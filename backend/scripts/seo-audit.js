// Technical SEO check of the live site, as a crawler sees it: fetches every
// sitemap URL with a Googlebot user agent and reports broken links, missing or
// duplicate titles/descriptions, H1 count, canonicals, JSON-LD and the pages
// with the fewest internal links. Read-only, takes about ten seconds.
//
// Usage (from backend/):  npm run seo:audit            readable report
//                         npm run seo:audit -- --json  machine-readable

const { SITE_URL } = require("../src/lib/site");

const HEADERS = { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" };
const CONCURRENCY = 8;
const TITLE_MAX = 65;
const DESCRIPTION_MAX = 160;
const DESCRIPTION_MIN = 70;

const decode = (s = "") =>
  s
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
const firstMatch = (html, re) => decode((html.match(re) || [])[1]);

// What one page's HTML says to a crawler. `links` are same-site URLs only.
const parsePage = (html) => {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<head[\s\S]*?<\/head>/g, " ");
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const links = [...body.matchAll(/<a\s[^>]*href="([^"#]+)/g)]
    .map((m) => decode(m[1]))
    .map((href) => (href.startsWith("/") && !href.startsWith("//") ? SITE_URL + href : href))
    .filter((href) => href === SITE_URL || href.startsWith(`${SITE_URL}/`));
  return {
    title: firstMatch(html, /<title>([^<]*)/),
    description: firstMatch(html, /<meta[^>]+name="description"[^>]*content="([^"]*)"/),
    canonical: firstMatch(html, /rel="canonical"[^>]*href="([^"]*)"/),
    noindex: /name="robots"[^>]*content="[^"]*noindex/.test(html),
    h1: (html.match(/<h1[\s>]/g) || []).length,
    words: body.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length,
    badJsonLd: jsonLd.filter((m) => {
      try {
        JSON.parse(m[1]);
        return false;
      } catch {
        return true;
      }
    }).length,
    links: [...new Set(links)],
  };
};

const pool = async (items, fn) => {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await fn(queue.shift());
    })
  );
};

// One retry: a cold serverless start can time out once.
const get = async (url, fetchImpl) => {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetchImpl(url, { headers: HEADERS, redirect: "manual", signal: AbortSignal.timeout(15000) });
      return { status: res.status, html: await res.text() };
    } catch (err) {
      if (attempt) return { status: 0, html: "", error: err.message };
    }
  }
};

const shortUrl = (url) => (url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) || "/" : url);
const sameUrl = (a, b) => a.replace(/\/$/, "") === b.replace(/\/$/, "");

const duplicates = (pages, key) => {
  const groups = {};
  for (const [url, p] of Object.entries(pages)) if (p[key]) (groups[p[key]] ||= []).push(shortUrl(url));
  return Object.values(groups).filter((urls) => urls.length > 1);
};

const audit = async (fetchImpl = fetch) => {
  const sitemap = await get(`${SITE_URL}/sitemap.xml`, fetchImpl);
  const urls = [...sitemap.html.matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => decode(m[1]));
  if (!urls.length) throw new Error(`No URLs in the sitemap (HTTP ${sitemap.status}).`);

  const pages = {};
  await pool(urls, async (url) => {
    const { status, html } = await get(url, fetchImpl);
    pages[url] = { status, ...parsePage(html) };
  });

  const linkedFrom = new Map();
  for (const [url, p] of Object.entries(pages))
    for (const link of p.links) linkedFrom.set(link, [...(linkedFrom.get(link) || []), url]);
  const known = new Set(urls.map((u) => u.replace(/\/$/, "")));
  const brokenLinks = [];
  await pool([...linkedFrom.keys()].filter((l) => !known.has(l.replace(/\/$/, ""))), async (link) => {
    const { status } = await get(link, fetchImpl);
    if (status !== 200) brokenLinks.push({ link: shortUrl(link), status, from: linkedFrom.get(link).map(shortUrl) });
  });

  const list = (test, value) =>
    Object.entries(pages)
      .filter(([url, p]) => test(p, url))
      .map(([url, p]) => (value ? `${shortUrl(url)} [${value(p)}]` : shortUrl(url)));
  return {
    pageCount: urls.length,
    problems: {
      "not HTTP 200": list((p) => p.status !== 200, (p) => p.status),
      "broken internal links": brokenLinks.map((b) => `${b.link} [${b.status}] on ${b.from.slice(0, 3).join(", ")}`),
      "noindex but in the sitemap": list((p) => p.noindex),
      "canonical points elsewhere": list((p, url) => !sameUrl(p.canonical, url), (p) => shortUrl(p.canonical) || "none"),
      "H1 count is not 1": list((p) => p.h1 !== 1, (p) => p.h1),
      "broken JSON-LD": list((p) => p.badJsonLd > 0),
      "duplicate titles": duplicates(pages, "title").map((g) => g.join(" = ")),
      "duplicate descriptions": duplicates(pages, "description").map((g) => g.join(" = ")),
      [`description over ${DESCRIPTION_MAX}`]: list((p) => p.description.length > DESCRIPTION_MAX, (p) => p.description.length),
      [`description under ${DESCRIPTION_MIN}`]: list((p) => p.description.length < DESCRIPTION_MIN, (p) => p.description.length),
    },
    notes: {
      [`title over ${TITLE_MAX}`]: list((p) => p.title.length > TITLE_MAX, (p) => p.title.length),
      "fewest internal links": urls
        .map((url) => [shortUrl(url), (linkedFrom.get(url) || []).length])
        .sort((a, b) => a[1] - b[1])
        .slice(0, 10)
        .map(([url, n]) => `${url} [${n}]`),
      "fewest words": Object.entries(pages)
        .sort((a, b) => a[1].words - b[1].words)
        .slice(0, 10)
        .map(([url, p]) => `${shortUrl(url)} [${p.words}]`),
    },
  };
};

const render = ({ pageCount, problems, notes }) => {
  const total = Object.values(problems).reduce((sum, items) => sum + items.length, 0);
  const section = ([name, items]) => `${items.length ? "✖" : "✔"} ${name}: ${items.length}${items.map((i) => `\n    ${i}`).join("")}`;
  return [
    `${pageCount} pages checked, ${total} problem(s)`,
    "",
    ...Object.entries(problems).map(section),
    "",
    ...Object.entries(notes).map(([name, items]) => `· ${name}: ${items.join("; ") || "none"}`),
  ].join("\n");
};

if (require.main === module) {
  audit()
    .then((result) => console.log(process.argv.includes("--json") ? JSON.stringify(result, null, 2) : render(result)))
    .catch((err) => {
      console.error(`✖ ${err.message}`);
      process.exitCode = 1;
    });
}

module.exports = { audit, parsePage, render };
