// Bot prerender. JS-less crawlers and social scrapers (Googlebot's first pass,
// facebookexternalhit, WhatsApp, Slackbot, Twitterbot, LinkedInBot, …) are
// routed here by vercel.json for a small set of public paths. Everyone else —
// every human browser — is never routed here and gets the untouched SPA shell.
//
// We fetch the built index.html once (cached), swap the tags between the
// <!--SEO:START--> / <!--SEO:END--> markers for this page's real title /
// description / canonical / OG tags, drop the page's JSON-LD in after
// <!--SEO:LD-->, and return it. Temporary failures must not return an empty
// shell with a 200, which search engines can classify as a soft 404.

const prisma = require("../../lib/prisma");
const { SITE_URL, slugify, localizePath, stripLocalePrefix } = require("../../lib/site");
const { buildHead, renderSiteFooter, LANDING_PAGES } = require("../../lib/seo-ld");
const { modelImageKey } = require("../../lib/serializers");
const { loadModelImageMap, loadModelContext } = require("../vehicles/vehicles.shared");
const { buildCanonicalVehicleMap } = require("../../lib/vehicle-models");
const { loadOtherPosts } = require("../blog/blog.shared");
const { loadReviewSeoData } = require("../reviews/reviews.shared");

const SHELL_URL = process.env.PRERENDER_SHELL_URL || `${SITE_URL}/index.html`;
const SHELL_TTL_MS = 10 * 60 * 1000;

let shellCache = { html: null, at: 0 };

const getShell = async () => {
  const now = Date.now();
  if (shellCache.html && now - shellCache.at < SHELL_TTL_MS) return shellCache.html;

  const res = await fetch(SHELL_URL, { headers: { "user-agent": "RentwinPrerender/1.0" } });
  if (!res.ok) throw new Error(`shell fetch ${res.status}`);
  const html = await res.text();
  if (!/<!--SEO:START-->/.test(html)) throw new Error("shell has no SEO markers");

  shellCache = { html, at: now };
  return html;
};

const esc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const renderHeadTags = (h) => {
  const ogUrl = h.canonical || h.url;
  // hreflang alternates — mirrors src/hooks/use-page-meta.js. Skipped for a
  // noindex page (h.canonical is null then), same as the client does, for a
  // Turkish-only page (h.monolingual — blog posts), which has no English
  // version to pair with, and for a vehicle page (h.noHreflang — its English
  // twin is noindex, see seo-ld buildHead).
  const canonicalPath =
    h.path && !h.monolingual && !h.noHreflang ? stripLocalePrefix(h.path) : null;
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<meta name="robots" content="${esc(h.robots)}" />`,
    h.canonical ? `<link rel="canonical" href="${esc(h.canonical)}" />` : null,
    h.canonical && canonicalPath
      ? `<link rel="alternate" hreflang="tr" href="${esc(SITE_URL + canonicalPath)}" />`
      : null,
    h.canonical && canonicalPath
      ? `<link rel="alternate" hreflang="en" href="${esc(SITE_URL + localizePath(canonicalPath, "en"))}" />`
      : null,
    h.canonical && canonicalPath
      ? `<link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + canonicalPath)}" />`
      : null,
    `<meta property="og:type" content="${esc(h.ogType)}" />`,
    `<meta property="og:site_name" content="Rentwin" />`,
    `<meta property="og:title" content="${esc(h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${esc(ogUrl)}" />`,
    `<meta property="og:image" content="${esc(h.ogImage)}" />`,
    `<meta property="og:image:alt" content="${esc(h.title)}" />`,
    h.ogImageDefault ? `<meta property="og:image:width" content="1200" />` : null,
    h.ogImageDefault ? `<meta property="og:image:height" content="630" />` : null,
    `<meta property="og:locale" content="${esc(h.ogLocale)}" />`,
    h.ogLocaleAlt ? `<meta property="og:locale:alternate" content="${esc(h.ogLocaleAlt)}" />` : null,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(h.title)}" />`,
    `<meta name="twitter:description" content="${esc(h.description)}" />`,
    `<meta name="twitter:image" content="${esc(h.ogImage)}" />`,
    `<meta name="twitter:image:alt" content="${esc(h.title)}" />`,
  ]
    .filter(Boolean)
    .join("\n    ");
};

// Approved visitor reviews end up in these blocks, so a "</script>" in a
// review must not close the tag: escaping "<" keeps the JSON identical for
// parsers while making the text inert as HTML.
const renderLd = (blocks) =>
  blocks
    .map(
      (data) =>
        `<script type="application/ld+json">\n${JSON.stringify(data).replace(/</g, "\\u003c")}\n</script>`
    )
    .join("\n  ");

const ROOT_OPEN = '<div id="root">';

// The shell's #root is never actually empty any more — it carries a static
// TR homepage-hero snapshot for FCP (index.html), which a real browser
// clears client-side (inline <script>) on every route but "/". A bot never
// runs that script, so without this it would read the homepage's hero copy
// under e.g. the vehicles-listing page's <head> — worse than an empty body.
// A plain regex can't safely find the *matching* closing </div> (the hero
// snapshot has nested <div>s of its own), so walk tag depth instead.
// Returns { contentStart, contentEnd } of #root's inner HTML, or null when
// #root is missing or unbalanced (callers then leave the HTML untouched
// rather than mangle it).
const findRootContent = (html) => {
  const start = html.indexOf(ROOT_OPEN);
  if (start === -1) return null;
  const contentStart = start + ROOT_OPEN.length;
  const tagRe = /<div\b[^>]*>|<\/div>/g;
  tagRe.lastIndex = contentStart;
  let depth = 1;
  let match;
  while ((match = tagRe.exec(html))) {
    depth += match[0] === "</div>" ? -1 : 1;
    if (depth === 0) return { contentStart, contentEnd: match.index };
  }
  return null;
};

// Every route but the bare "/": #root's snapshot is swapped for the page's
// own body (head.bodyHtml, or "" when it has none).
const replaceRootContent = (html, bodyHtml) => {
  const root = findRootContent(html);
  if (!root) return html;
  return html.slice(0, root.contentStart) + bodyHtml + html.slice(root.contentEnd);
};

// The bare "/": the hero snapshot stays and the rest of the homepage is
// added after it, inside #root.
const appendToRootContent = (html, bodyHtml) => {
  const root = findRootContent(html);
  if (!root || !bodyHtml) return html;
  return html.slice(0, root.contentEnd) + bodyHtml + html.slice(root.contentEnd);
};

const inject = (shell, head) => {
  let html = shell.replace(
    /<!--SEO:START-->[\s\S]*?<!--SEO:END-->/,
    `<!--SEO:START-->\n    ${renderHeadTags(head)}\n    <!--SEO:END-->`
  );
  if (head.jsonLd.length) {
    html = html.replace("<!--SEO:LD-->", `<!--SEO:LD-->\n  ${renderLd(head.jsonLd)}`);
  }
  html = html.replace(/<html lang="[^"]*"/, `<html lang="${head.htmlLang}"`);
  // The bare (Turkish) "/" ships its own real hero-snapshot content in #root
  // already (see the ROOT_OPEN comment above), so it is kept, and the rest
  // of the homepage (head.bodyHtml: popular cars, offers, services, the
  // Aliağa guide) is appended after it — without that a JS-less crawler
  // read only the ~60-word hero on the page that ranks for "aliağa araç
  // kiralama". Checked against the raw request path, not the canonicalized
  // one, so "/en" (whose canonical path is also "/") gets its whole English
  // body instead of the Turkish snapshot. Every other route's #root is
  // replaced with its own server-rendered body. The site footer's links close
  // every page, as they do in the browser.
  const body = (head.bodyHtml || "") + renderSiteFooter(head.htmlLang);
  if (head.path === "/") {
    html = appendToRootContent(html, body);
  } else {
    html = replaceRootContent(html, body);
  }
  return html;
};

// Resolve the dynamic data a path needs before building its <head>. The data
// itself (a vehicle, the fleet list, ...) is identical regardless of
// language, so matching/lookups below are done against the canonical
// (unprefixed/TR-shaped) path — the returned `path` stays the original
// (possibly "/en"-prefixed) one, which is all buildHead needs to localize.
const resolvePath = async (reqPath) => {
  const canonicalPath = stripLocalePrefix(reqPath);
  const vehicleMatch = canonicalPath.match(/^\/vehicles\/([^/]+)$/);
  if (vehicleMatch) {
    const [vehicle, modelImages] = await Promise.all([
      prisma.vehicle.findUnique({
        where: { id: vehicleMatch[1] },
        include: { images: { orderBy: { createdAt: "asc" }, take: 1 } },
      }),
      loadModelImageMap(),
    ]);
    // Mirror the SPA's getVehicleById so a bot and a browser never see
    // different pages for the same URL: out-of-service still renders, but a
    // sold vehicle is retired from the fleet and 404s on both.
    if (!vehicle || vehicle.soldAt) return { path: reqPath, vehicleMissing: true };
    // Model-level canonical, fleet variants and "Benzer Araçlar" (other
    // models' canonical pages) — same source as the public detail API.
    const { canonicalId: canonicalVehicleId, variants, related } = await loadModelContext(vehicle);
    const image =
      modelImages.get(modelImageKey(vehicle.brand, vehicle.model))?.blobUrl ||
      vehicle.images[0]?.blobUrl ||
      null;
    const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
    const brand = clean(vehicle.brand);
    const model = clean(vehicle.model);
    return {
      path: reqPath,
      vehicle: {
        name: `${brand} ${model}`.trim(),
        brand,
        model,
        image,
        transmission: vehicle.transmission,
        fuelType: vehicle.fuelType,
        modelYear: vehicle.modelYear,
        color: vehicle.color,
        dailyPrice: vehicle.dailyPrice,
        monthlyPrice: vehicle.monthlyPrice,
        variants,
      },
      related,
      canonicalVehicleId,
    };
  }

  const locationMatch = canonicalPath.match(/^\/lokasyonlar\/([^/]+)$/);
  if (locationMatch) {
    const slug = locationMatch[1];
    const locations = await prisma.location.findMany({ select: { name: true } });
    const match = locations.find((l) => slugify(l.name) === slug);
    if (!match) return { path: reqPath, locationMissing: true };
    // An office page (Manisa) lists the cars that can be brought there with
    // their prices (seo-ld.js renderLocationDetailBody); other pages ignore it.
    const fleet = await prisma.vehicle.findMany({
      where: { outOfService: false, soldAt: null, passiveAt: null },
      select: {
        id: true,
        brand: true,
        model: true,
        bodyType: true,
        transmission: true,
        fuelType: true,
        dailyPrice: true,
        monthlyPrice: true,
        createdAt: true,
      },
    });
    return { path: reqPath, locationName: match.name, slug, fleet };
  }

  const postMatch = canonicalPath.match(/^\/blog\/([^/]+)$/);
  if (postMatch) {
    const post = await prisma.blogPost.findUnique({ where: { slug: postMatch[1] } });
    if (!post || !post.published) return { path: reqPath, postMissing: true };
    const [imageRow, otherPosts] = await Promise.all([
      post.imageId
        ? prisma.vehicleImage.findUnique({ where: { id: post.imageId }, select: { blobUrl: true } })
        : null,
      loadOtherPosts(prisma, post.id),
    ]);
    const image = imageRow?.blobUrl || null;
    return {
      path: reqPath,
      post: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        image,
        publishedAt: post.publishedAt,
        updatedAt: post.updatedAt,
        otherPosts,
      },
    };
  }

  // Listing pages: hand buildHead the data it needs for an ItemList (and, for
  // /kampanyalar, the server-rendered card list).
  if (canonicalPath === "/vehicles") {
    const fleet = await prisma.vehicle.findMany({
      where: { outOfService: false, soldAt: null, passiveAt: null },
      select: { id: true, brand: true, model: true, createdAt: true },
      orderBy: { model: "asc" },
    });
    // One entry per model — its canonical page. The other units of a model
    // canonicalize to it, so listing them only fed crawlers duplicate URLs.
    const canonical = buildCanonicalVehicleMap(fleet);
    const vehicles = fleet.filter((v) => canonical.get(v.id) === null).slice(0, 100);
    return { path: reqPath, vehicles };
  }

  // Service landing pages: every active unit — buildHead groups them into one
  // entry per model (its canonical page) and filters / prices from there.
  if (LANDING_PAGES[canonicalPath]) {
    const fleet = await prisma.vehicle.findMany({
      where: { outOfService: false, soldAt: null, passiveAt: null },
      select: {
        id: true,
        brand: true,
        model: true,
        bodyType: true,
        transmission: true,
        fuelType: true,
        dailyPrice: true,
        monthlyPrice: true,
        createdAt: true,
      },
    });
    return { path: reqPath, fleet };
  }

  if (canonicalPath === "/lokasyonlar") {
    const locations = await prisma.location.findMany({
      select: { name: true },
      orderBy: { name: "asc" },
    });
    return { path: reqPath, locations };
  }

  if (canonicalPath === "/blog") {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, title: true, excerpt: true },
      orderBy: { publishedAt: "desc" },
      take: 100,
    });
    return { path: reqPath, posts };
  }

  if (canonicalPath === "/kampanyalar") {
    const rows = await prisma.campaign.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    const imageIds = rows.map((c) => c.imageId).filter(Boolean);
    const images = imageIds.length
      ? await prisma.vehicleImage.findMany({
          where: { id: { in: imageIds } },
          select: { id: true, blobUrl: true },
        })
      : [];
    const blobById = new Map(images.map((i) => [i.id, i.blobUrl]));
    return {
      path: reqPath,
      campaigns: rows.map((c) => ({
        title: c.title,
        description: c.description,
        image: c.imageId ? blobById.get(c.imageId) || null : null,
        ctaLabel: c.ctaLabel,
        ctaUrl: c.ctaUrl,
        startsAt: c.startsAt,
        endsAt: c.endsAt,
      })),
    };
  }

  if (canonicalPath === "/" || canonicalPath === "/yorumlar") {
    const { reviewSummary, reviews } = await loadReviewSeoData(prisma);
    return { path: reqPath, reviewSummary, reviews };
  }

  return { path: reqPath };
};

const renderPage = async (req, res) => {
  // "/" stays "/"; everything else loses its trailing slash.
  const reqPath = req.path === "/" ? "/" : req.path.replace(/\/+$/, "");

  try {
    const [shell, data] = await Promise.all([getShell(), resolvePath(reqPath)]);
    const head = buildHead(data);
    const statusCode =
      data.vehicleMissing || data.locationMissing || data.postMissing ? 404 : 200;
    res.set("Content-Type", "text/html; charset=utf-8");
    // A missing page may exist a minute later (a new post, car or location), so
    // its 404 must not be served stale for a day.
    res.set(
      "Cache-Control",
      statusCode === 404
        ? "public, s-maxage=60"
        : "public, s-maxage=3600, stale-while-revalidate=86400"
    );
    return res.status(statusCode).send(inject(shell, head));
  } catch (err) {
    console.error("prerender failed:", err);
    res.set("Content-Type", "text/html; charset=utf-8");
    res.set("Cache-Control", "no-store");
    res.set("Retry-After", "60");
    return res
      .status(503)
      .send(
        "<!DOCTYPE html><html lang=\"tr\"><head><meta charset=\"UTF-8\" />" +
          '<meta name="robots" content="noindex, nofollow" />' +
          "<title>Geçici olarak kullanılamıyor | Rentwin</title></head>" +
          "<body><main><h1>Sayfa geçici olarak kullanılamıyor</h1>" +
          "<p>Lütfen daha sonra tekrar deneyin.</p></main></body></html>"
      );
  }
};

module.exports = { renderPage, renderHeadTags, renderLd, inject };
