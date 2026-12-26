const test = require("node:test");
const assert = require("node:assert/strict");
const { audit, parsePage, render } = require("./seo-audit");
const { SITE_URL } = require("../src/lib/site");

const page = ({ path, title, body = "", h1 = 1 }) =>
  `<html><head><title>${title}</title><meta name="description" content="${"Rentwin'in açıklaması ".repeat(4)}${title}" />` +
  `<link rel="canonical" href="${SITE_URL}${path}" /></head><body>${"<h1>x</h1>".repeat(h1)}${body}</body></html>`;

const fakeSite = (routes) => async (url) => {
  const html = routes[url.replace(SITE_URL, "")];
  return { status: html === undefined ? 404 : 200, text: async () => html || "" };
};

test("parsePage keeps same-site links only and decodes entities", () => {
  const p = parsePage(
    page({ path: "/a", title: "Aliağa&#39;da", body: '<a href="/b#x">b</a><a class="c" href="https://example.com/">e</a>' })
  );
  assert.equal(p.title, "Aliağa'da");
  assert.deepEqual(p.links, [`${SITE_URL}/b`]);
  assert.equal(p.h1, 1);
});

test("audit reports broken links, duplicate titles and extra H1s", async () => {
  const result = await audit(
    fakeSite({
      "/sitemap.xml": `<loc>${SITE_URL}/a</loc><loc>${SITE_URL}/b</loc>`,
      "/a": page({ path: "/a", title: "Same", body: '<a href="/missing">m</a><a href="/b">b</a>' }),
      "/b": page({ path: "/b", title: "Same", h1: 2 }),
    })
  );
  assert.equal(result.pageCount, 2);
  assert.deepEqual(result.problems["broken internal links"], ["/missing [404] on /a"]);
  assert.deepEqual(result.problems["duplicate titles"], ["/a = /b"]);
  assert.deepEqual(result.problems["H1 count is not 1"], ["/b [2]"]);
  assert.deepEqual(result.problems["not HTTP 200"], []);
  assert.match(render(result), /2 pages checked, 4 problem/);
});
