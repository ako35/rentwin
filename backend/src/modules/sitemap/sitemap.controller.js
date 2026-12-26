const prisma = require("../../lib/prisma");
const asyncHandler = require("../../middleware/async-handler");
const { modelImageKey } = require("../../lib/serializers");
const { loadModelImageMap, buildCanonicalVehicleMap } = require("../vehicles/vehicles.shared");
const { SITE_URL, slugify, localizePath } = require("../../lib/site");

const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/vehicles", changefreq: "daily", priority: "0.9" },
  { path: "/ticari-arac-kiralama", changefreq: "weekly", priority: "0.8" },
  { path: "/cift-kabin-kamyonet-kiralama", changefreq: "weekly", priority: "0.8" },
  { path: "/uzun-donem-arac-kiralama", changefreq: "weekly", priority: "0.8" },
  { path: "/kurumsal-arac-kiralama", changefreq: "weekly", priority: "0.8" },
  { path: "/depozitosuz-arac-kiralama", changefreq: "weekly", priority: "0.8" },
  { path: "/arac-kiralama-fiyatlari", changefreq: "weekly", priority: "0.8" },
  { path: "/lokasyonlar", changefreq: "weekly", priority: "0.7" },
  { path: "/kampanyalar", changefreq: "weekly", priority: "0.6" },
  { path: "/blog", changefreq: "weekly", priority: "0.6" },
  { path: "/yorumlar", changefreq: "weekly", priority: "0.6" },
  { path: "/about", changefreq: "monthly", priority: "0.5" },
  { path: "/sss", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3" },
];

const xmlEscape = (s = "") =>
  s.replace(/[<>&'"]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[ch]));

// Every entry also lists its TR/EN twin via the xhtml:link sitemap-alternate
// convention (same signal as the <link rel=alternate hreflang> tag each page
// itself carries — see use-page-meta.js / prerender.controller.js) so a
// search engine can discover /en/* straight from the sitemap, not only by
// crawling a page and following its hreflang tag.
const urlEntry = ({ path, lastmod, changefreq, priority, image, images, alternates }) =>
  [
    "  <url>",
    `    <loc>${SITE_URL}${path}</loc>`,
    ...(alternates || []).map(
      (a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${xmlEscape(SITE_URL + a.path)}" />`
    ),
    lastmod ? `    <lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>` : null,
    changefreq ? `    <changefreq>${changefreq}</changefreq>` : null,
    priority ? `    <priority>${priority}</priority>` : null,
    ...[]
      .concat(image || [], images || [])
      .filter(Boolean)
      .map((loc) => `    <image:image><image:loc>${xmlEscape(loc)}</image:loc></image:image>`),
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");

// One TR entry (keeping its image(s)) + its "/en" twin, each cross-linked to
// the other. The EN twin drops the image entries — same photos, no need to
// list them twice.
const withEnglishTwin = (entry) => {
  const enPath = localizePath(entry.path, "en");
  const alternates = [
    { hreflang: "tr", path: entry.path },
    { hreflang: "en", path: enPath },
    { hreflang: "x-default", path: entry.path },
  ];
  const { image, images, ...rest } = entry;
  return [
    { ...entry, alternates },
    { ...rest, path: enPath, alternates },
  ];
};

const latest = (rows, field) =>
  rows.reduce((max, r) => (r[field] && r[field] > max ? r[field] : max), new Date(0));

// Dynamic sitemap: static pages and locations (each doubled for its English
// "/en/..." twin), every model's canonical vehicle page (TR only) and blog
// posts (TR only).
const getSitemap = asyncHandler(async (req, res) => {
  const [vehicles, locations, campaigns, posts, reviewsAgg, modelImages] = await Promise.all([
    prisma.vehicle.findMany({
      where: { outOfService: false, soldAt: null, passiveAt: null },
      select: {
        id: true,
        brand: true,
        model: true,
        modelYear: true,
        transmission: true,
        fuelType: true,
        createdAt: true,
        updatedAt: true,
        images: { select: { blobUrl: true }, orderBy: { createdAt: "asc" }, take: 1 },
      },
    }),
    prisma.location.findMany({ select: { name: true, createdAt: true } }),
    prisma.campaign.findMany({ where: { active: true }, select: { imageId: true, updatedAt: true } }),
    prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true, imageId: true, updatedAt: true },
    }),
    prisma.review.aggregate({ where: { status: "APPROVED" }, _max: { createdAt: true } }),
    loadModelImageMap(),
  ]);

  const vehicleImage = (v) =>
    modelImages.get(modelImageKey(v.brand, v.model))?.blobUrl || v.images[0]?.blobUrl;

  // A sitemap should only ever list canonical URLs — every unit of a model
  // but one points `rel=canonical` at that model's canonical page and has no
  // business being submitted here under its own URL (see
  // lib/vehicle-models.js buildCanonicalVehicleMap).
  const canonicalVehicleMap = buildCanonicalVehicleMap(vehicles);
  const canonicalVehicles = vehicles.filter((v) => canonicalVehicleMap.get(v.id) == null);

  const campaignImageIds = campaigns.map((c) => c.imageId).filter(Boolean);
  const postImageIds = posts.map((p) => p.imageId).filter(Boolean);
  const orphanImageIds = [...new Set([...campaignImageIds, ...postImageIds])];
  const orphanImages = orphanImageIds.length
    ? await prisma.vehicleImage.findMany({
        where: { id: { in: orphanImageIds } },
        select: { id: true, blobUrl: true },
      })
    : [];
  const blobById = new Map(orphanImages.map((i) => [i.id, i.blobUrl]));
  const campaignImageUrls = campaignImageIds.map((id) => blobById.get(id)).filter(Boolean);

  // The listing pages are as fresh as the most recently touched item they list.
  const fleetLastmod = latest(vehicles, "updatedAt");
  const staticLastmod = fleetLastmod.getTime() ? fleetLastmod : new Date();
  const locationsLastmod = latest(locations, "createdAt");
  const campaignsLastmod = latest(campaigns, "updatedAt");
  const postsLastmod = latest(posts, "updatedAt");
  const reviewsLastmod = reviewsAgg._max.createdAt;

  const staticLastmodByPath = {
    "/": staticLastmod,
    "/vehicles": staticLastmod,
    // The service landing pages list fleet models (and their prices).
    "/ticari-arac-kiralama": staticLastmod,
    "/cift-kabin-kamyonet-kiralama": staticLastmod,
    "/uzun-donem-arac-kiralama": staticLastmod,
    "/kurumsal-arac-kiralama": staticLastmod,
    "/depozitosuz-arac-kiralama": staticLastmod,
    "/arac-kiralama-fiyatlari": staticLastmod,
    "/lokasyonlar": locationsLastmod.getTime() ? locationsLastmod : undefined,
    "/kampanyalar": campaignsLastmod.getTime() ? campaignsLastmod : undefined,
    "/blog": postsLastmod.getTime() ? postsLastmod : undefined,
    "/yorumlar": reviewsLastmod || undefined,
  };

  const entries = [
    ...STATIC_ROUTES.flatMap((r) =>
      withEnglishTwin({
        ...r,
        ...(staticLastmodByPath[r.path] ? { lastmod: staticLastmodByPath[r.path] } : {}),
        ...(r.path === "/kampanyalar" && campaignImageUrls.length ? { images: campaignImageUrls } : {}),
      })
    ),
    // Vehicle pages: TR only. /en/vehicles/:id is noindex (see seo-ld
    // buildHead), so it isn't submitted and the TR entry has no hreflang pair.
    ...canonicalVehicles.map((v) => ({
      path: `/vehicles/${v.id}`,
      lastmod: v.updatedAt,
      changefreq: "weekly",
      priority: "0.8",
      image: vehicleImage(v),
    })),
    ...locations.flatMap((l) =>
      withEnglishTwin({
        path: `/lokasyonlar/${slugify(l.name)}`,
        lastmod: l.createdAt,
        changefreq: "monthly",
        priority: "0.6",
      })
    ),
    // Blog posts are Turkish-only (BlogPost has no translation fields) — the
    // /en/blog/:slug URL canonicalizes to the TR page (see seo-ld buildHead),
    // so it's not listed here and the TR entry carries no hreflang pair.
    ...posts.map((p) => ({
      path: `/blog/${p.slug}`,
      lastmod: p.updatedAt,
      changefreq: "monthly",
      priority: "0.6",
      image: p.imageId ? blobById.get(p.imageId) : undefined,
    })),
  ];

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' +
    ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' +
    ' xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    entries.map(urlEntry).join("\n") +
    "\n</urlset>\n";

  res.set("Content-Type", "application/xml; charset=utf-8");
  res.set("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.send(xml);
});

module.exports = { getSitemap };
