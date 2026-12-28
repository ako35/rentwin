const test = require("node:test");
const assert = require("node:assert/strict");
const { autoRentalLd, buildHead, officeLd } = require("./seo-ld");
const { SITE_URL } = require("./site");
const trHomeCopy = require("../../../src/i18n/locales/tr/home.json");
const enHomeCopy = require("../../../src/i18n/locales/en/home.json");
const trVehiclesCopy = require("../../../src/i18n/locales/tr/vehicles.json");
const enVehiclesCopy = require("../../../src/i18n/locales/en/vehicles.json");
const trLocationsCopy = require("../../../src/i18n/locales/tr/locations.json");
const enLocationsCopy = require("../../../src/i18n/locales/en/locations.json");

const cases = [
  { path: "/vehicles", heading: "Araçlarımız" },
  { path: "/en/vehicles", heading: "Our Vehicles" },
  { path: "/lokasyonlar", heading: "Lokasyonlarımız" },
  { path: "/en/lokasyonlar", heading: "Our Locations" },
  { path: "/blog", heading: "Blog" },
  { path: "/en/blog", heading: "Blog" },
  { path: "/sss", heading: "Sıkça Sorulan Sorular" },
  { path: "/en/sss", heading: "Frequently Asked Questions" },
  { path: "/contact", heading: "İletişim" },
  { path: "/en/contact", heading: "Contact Us" },
  { path: "/en", heading: "Car Rental in Aliağa" },
  { path: "/privacy-policy", heading: "Gizlilik ve Kişisel Verilerin Korunması Politikası" },
  { path: "/en/privacy-policy", heading: "Privacy &amp; Personal Data Protection Policy" },
];

for (const { path, heading } of cases) {
  test(`crawler body for ${path} includes its localized H1`, () => {
    const { bodyHtml } = buildHead({ path });
    const headings = bodyHtml.match(/<h1>/g) || [];
    assert.equal(headings.length, 1);
    assert.ok(bodyHtml.includes(`<h1>${heading}</h1>`));
  });
}

for (const path of ["/en", "/privacy-policy", "/en/privacy-policy"]) {
  test(`crawler body for ${path} includes meaningful page content`, () => {
    const { bodyHtml } = buildHead({ path });
    assert.ok(bodyHtml.length > 500);
    assert.match(bodyHtml, /<p>[^<]{40,}<\/p>/);
  });
}

for (const [path, locale] of [
  ["/lokasyonlar/aliaga", "tr"],
  ["/en/lokasyonlar/aliaga", "en"],
  ["/lokasyonlar/izmir-havalimani", "tr"],
  ["/en/lokasyonlar/izmir-havalimani", "en"],
]) {
  test(`crawler location body for ${path} includes localized local guidance`, () => {
    const slug = path.includes("izmir-havalimani") ? "izmir-havalimani" : "aliaga";
    const name = slug === "aliaga" ? "Aliağa" : "İzmir Havalimanı";
    const { bodyHtml } = buildHead({ path, locationName: name, slug });
    const expectedTitle =
      slug === "aliaga"
        ? locale === "en"
          ? "Renting a car in Aliağa"
          : "Aliağa'da araç kiralama hakkında"
        : locale === "en"
          ? "Car delivery at Adnan Menderes Airport"
          : "Adnan Menderes Havalimanı'nda araç teslimi";
    assert.ok(bodyHtml.includes(expectedTitle));
    // Every location page links to the price list, like the client page.
    assert.match(
      bodyHtml,
      locale === "en"
        ? /\/en\/arac-kiralama-fiyatlari">Car Rental Prices<\/a>/
        : /\/arac-kiralama-fiyatlari">Araç Kiralama Fiyatları<\/a>/
    );
    if (slug === "aliaga") assert.ok(bodyHtml.includes("356 Sk."));
  });
}

test("crawler airport page: fleet with prices, terminals, airport return and related links", () => {
  const fleet = [{ id: "egea-1", brand: "FIAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 2500, createdAt: new Date("2026-01-01T00:00:00Z") }];
  const tr = buildHead({ path: "/lokasyonlar/izmir-havalimani", locationName: "İzmir Havalimanı", slug: "izmir-havalimani", fleet });
  assert.match(tr.bodyHtml, /\/vehicles\/egea-1">Fiat Egea<\/a> günlük 2\.500 TL/);
  assert.ok(tr.bodyHtml.includes("dış hatlar"));
  assert.match(tr.bodyHtml, /<h2>İlgili sayfalar<\/h2><ul><li><a href="https:\/\/rentwin\.com\.tr\/blog\/izmir-adnan-menderes-havalimani-nda-arac-kiralama-rehberi">/);
  const faq = tr.jsonLd.find((node) => node["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, 11);

  const en = buildHead({ path: "/en/lokasyonlar/izmir-havalimani", locationName: "İzmir Havalimanı", slug: "izmir-havalimani", fleet }).bodyHtml;
  assert.ok(en.includes("Cars you can collect at İzmir Airport, with prices"));
  assert.match(en, /<h2>Related pages<\/h2><ul><li><a href="https:\/\/rentwin\.com\.tr\/en\/blog\/izmir-adnan-menderes/);
});

test("Manisa page: district pick-up FAQ, related links; corporate regions link to the office pages", () => {
  const tr = buildHead({ path: "/lokasyonlar/manisa", locationName: "Manisa", slug: "manisa" });
  assert.ok(tr.bodyHtml.includes("Turgutlu, Akhisar, Salihli"));
  assert.match(tr.bodyHtml, /<h2>İlgili sayfalar<\/h2><ul><li><a href="https:\/\/rentwin\.com\.tr\/kurumsal-arac-kiralama">/);
  assert.equal(tr.jsonLd.find((node) => node["@type"] === "FAQPage").mainEntity.length, 8);
  const en = buildHead({ path: "/en/lokasyonlar/manisa", locationName: "Manisa", slug: "manisa" }).bodyHtml;
  assert.match(en, /\/en\/kurumsal-arac-kiralama">Corporate Car Rental/);

  const corp = buildHead({ path: "/kurumsal-arac-kiralama", fleet: [] }).bodyHtml;
  assert.match(corp, /<a href="https:\/\/rentwin\.com\.tr\/lokasyonlar\/manisa">Manisa ofisi<\/a>/);
  const corpEn = buildHead({ path: "/en/kurumsal-arac-kiralama", fleet: [] }).bodyHtml;
  assert.match(corpEn, /\/en\/lokasyonlar\/manisa">Manisa office<\/a>/);
});

test("crawler location body for Bursa explains address delivery in both languages", () => {
  const tr = buildHead({
    path: "/lokasyonlar/bursa",
    locationName: "Bursa",
    slug: "bursa",
  }).bodyHtml;
  const en = buildHead({
    path: "/en/lokasyonlar/bursa",
    locationName: "Bursa",
    slug: "bursa",
  }).bodyHtml;

  // Only monthly / long-term rentals are delivered to Bursa (owner, 23 Dec 2026).
  assert.match(tr, /yalnızca aylık ve uzun dönem kiralamalar içindir/);
  assert.match(en, /only for monthly and long-term rentals/);
  assert.doesNotMatch(en, /Fast pick-up and drop-off at Bursa/);
});

test("crawler Manisa page carries the office address, its copy and an office node", () => {
  for (const [path, title] of [
    ["/lokasyonlar/manisa", "Manisa'da araç kiralama hakkında"],
    ["/en/lokasyonlar/manisa", "Renting a car in Manisa"],
  ]) {
    const head = buildHead({ path, locationName: "Manisa", slug: "manisa" });
    assert.ok(head.bodyHtml.includes(title));
    assert.ok(head.bodyHtml.includes("89 Sk. Tevfik Çiftçi No: 27A"));
    const office = head.jsonLd.find((node) => node["@id"] === `${SITE_URL}/lokasyonlar/manisa#office`);
    assert.ok(office, "office AutoRental node");
    assert.equal(office["@type"], "AutoRental");
    assert.equal(office.address.addressLocality, "Yunusemre");
    assert.equal(office.address.addressRegion, "Manisa");
    assert.equal(office.address.postalCode, "45140");
    assert.deepEqual(office.parentOrganization, { "@id": `${SITE_URL}/#organization` });
    // Google only places the address approximately — no coordinates until the
    // shop has its own Business Profile pin.
    assert.equal(office.geo, undefined);
  }
});

test("crawler Manisa page lists cars and commercial vehicles with their lowest daily price", () => {
  const at = (day) => new Date(`2026-01-0${day}T00:00:00Z`);
  const fleet = [
    { id: "egea-1", brand: "FIAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 3000, createdAt: at(1) },
    { id: "egea-2", brand: "FIAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 2500, createdAt: at(2) },
    { id: "doblo-1", brand: "FİAT", model: "DOBLO", bodyType: "BINEK", dailyPrice: 3000, createdAt: at(3) },
    { id: "doblo-2", brand: "FİAT", model: "DOBLO", bodyType: "PANELVAN_MINIBUS", dailyPrice: 3200, createdAt: at(4) },
    { id: "courier-1", brand: "FORD", model: "COURİER", bodyType: "PANELVAN_MINIBUS", dailyPrice: null, createdAt: at(5) },
  ];
  const tr = buildHead({ path: "/lokasyonlar/manisa", locationName: "Manisa", slug: "manisa", fleet }).bodyHtml;
  assert.ok(tr.includes("Manisa&#39;ya getirebileceğimiz kiralık araçlar ve fiyatlar") || tr.includes("Manisa'ya getirebileceğimiz kiralık araçlar ve fiyatlar"));
  assert.ok(tr.includes("Manisa rent a car"));
  // Egea is a car at its cheapest unit's price, linked to its canonical unit.
  assert.match(tr, /<h3>Binek araçlar<\/h3><ul><li><a href="[^"]*\/vehicles\/egea-1">Fiat Egea<\/a> günlük 2\.500 TL \+ KDV/);
  // One commercial unit makes the whole model commercial (the /ticari rule).
  assert.match(tr, /<h3>Ticari araçlar<\/h3><ul><li><a href="[^"]*\/vehicles\/doblo-1">Fiat Doblo<\/a> günlük 3\.000 TL/);
  // An unpriced model is left out.
  assert.ok(!tr.includes("Courier"));

  const en = buildHead({ path: "/en/lokasyonlar/manisa", locationName: "Manisa", slug: "manisa", fleet }).bodyHtml;
  assert.ok(en.includes("Cars we can bring to Manisa, with prices"));
  assert.match(en, /\/en\/vehicles\/egea-1">Fiat Egea<\/a> from 2\.500 TL \+ VAT a day/);

  // Locations without the fleet copy stay as they were.
  const urla = buildHead({ path: "/lokasyonlar/urla", locationName: "Urla", slug: "urla", fleet }).bodyHtml;
  assert.ok(!urla.includes("Binek araçlar"));
});

test("crawler Bursa page lists monthly prices, never daily ones", () => {
  const at = new Date("2026-01-01T00:00:00Z");
  const fleet = [
    { id: "egea-1", brand: "FIAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 2500, monthlyPrice: 47500, createdAt: at },
    { id: "clio-1", brand: "RENAULT", model: "CLIO", bodyType: "BINEK", dailyPrice: 3000, monthlyPrice: null, createdAt: at },
  ];
  const tr = buildHead({ path: "/lokasyonlar/bursa", locationName: "Bursa", slug: "bursa", fleet }).bodyHtml;
  assert.match(tr, /vehicles\/egea-1">Fiat Egea<\/a> aylık 47\.500 TL \+ KDV/);
  assert.ok(!/günlük [\d.]+ TL/.test(tr));
  assert.ok(!tr.includes("clio-1"));
  const en = buildHead({ path: "/en/lokasyonlar/bursa", locationName: "Bursa", slug: "bursa", fleet }).bodyHtml;
  assert.match(en, /Fiat Egea<\/a> from 47\.500 TL \+ VAT a month/);
});

test("/depozitosuz-arac-kiralama lists every priced model and says no card is needed", () => {
  const fleet = [
    { id: "d1", brand: "FİAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 2500, monthlyPrice: 47500, createdAt: "2026-09-02" },
    { id: "d2", brand: "FORD", model: "COURIER", bodyType: "PANELVAN_MINIBUS", dailyPrice: null, monthlyPrice: null, createdAt: "2026-09-02" },
  ];
  const head = buildHead({ path: "/depozitosuz-arac-kiralama", fleet });
  assert.equal(head.canonical, `${SITE_URL}/depozitosuz-arac-kiralama`);
  assert.match(head.bodyHtml, /EGEA/);
  assert.doesNotMatch(head.bodyHtml, /COURIER/);
  assert.match(head.bodyHtml, /Kredi kartı şart değil/);
  assert.match(buildHead({ path: "/en/depozitosuz-arac-kiralama", fleet }).bodyHtml, /A credit card is not required/);
});

// The owner confirmed (24 Dec 2026) that a credit card is not a condition.
test("no page asks for a credit card in the renter's name", () => {
  for (const locale of ["tr", "en"]) {
    for (const ns of ["faq", "landing", "locations", "home"]) {
      const text = JSON.stringify(require(`../../../src/i18n/locales/${locale}/${ns}.json`));
      assert.doesNotMatch(text, /adına (bir )?kredi kartı|adınıza kredi kart|ve kartınızla|credit card in (the renter's|your own) name|licence,? and card/);
    }
  }
});

test("crawler Aliağa page links to the Foça and Çandarlı pages", () => {
  const body = buildHead({ path: "/lokasyonlar/aliaga", locationName: "Aliağa", slug: "aliaga" }).bodyHtml;
  assert.match(body, /href="https:\/\/rentwin\.com\.tr\/lokasyonlar\/foca"/);
  assert.match(body, /href="https:\/\/rentwin\.com\.tr\/lokasyonlar\/candarli"/);
});

test("crawler Foça and Çandarlı pages: own copy, one-month minimum, both languages", () => {
  for (const [slug, name] of [["foca", "Foça"], ["candarli", "Çandarlı"]]) {
    assert.equal(require("./site").slugify(name), slug); // a capital Ç must not be dropped
    const tr = buildHead({ path: `/lokasyonlar/${slug}`, locationName: name, slug });
    const en = buildHead({ path: `/en/lokasyonlar/${slug}`, locationName: name, slug });
    assert.equal(tr.title, `${name} Araç Kiralama | Rentwin`);
    assert.match(tr.bodyHtml, /en az 1 aylık kiralamalar içindir/);
    assert.match(en.bodyHtml, /is for rentals of at least 1 month/);
    assert.doesNotMatch(tr.bodyHtml + en.bodyHtml, /7\/24|24\/7|24 saat/);
    assert.ok(tr.jsonLd.some((ld) => ld["@type"] === "FAQPage"));
  }
});

test("only office locations get an office node", () => {
  assert.equal(officeLd("bursa"), null);
  const head = buildHead({ path: "/lokasyonlar/bursa", locationName: "Bursa", slug: "bursa" });
  assert.ok(!head.jsonLd.some((node) => String(node["@id"] || "").endsWith("#office")));
});

test("business structured data uses the confirmed Aliağa address coordinates", () => {
  assert.deepEqual(autoRentalLd().geo, {
    "@type": "GeoCoordinates",
    latitude: 38.7928859,
    longitude: 26.9683881,
  });
});

test("home and vehicle metadata target local rental searches in both languages", () => {
  const trHome = buildHead({ path: "/" });
  const enHome = buildHead({ path: "/en" });
  const trVehicles = buildHead({ path: "/vehicles" });
  const enVehicles = buildHead({ path: "/en/vehicles" });

  assert.equal(trHome.title, trHomeCopy.seo.title);
  assert.equal(enHome.title, enHomeCopy.seo.title);
  assert.equal(trHome.description, trHomeCopy.seo.description);
  assert.equal(enHome.description, enHomeCopy.seo.description);
  assert.equal(trVehicles.title, trVehiclesCopy.seoTitle);
  assert.equal(enVehicles.title, enVehiclesCopy.seoTitle);
  assert.equal(trVehicles.description, trVehiclesCopy.seoDescription);
  assert.equal(enVehicles.description, enVehiclesCopy.seoDescription);
  assert.match(trHome.title, /Aliağa Araç Kiralama/);
  assert.match(enHome.title, /Aliağa Car Rental/);
  // Airport delivery + no deposit in both; the Turkish copy dropped "7/24" on 28 Dec 2026.
  assert.match(trHome.description, /Havalimanı teslimi/);
  assert.match(trHome.description, /Depozito yok/);
  assert.doesNotMatch(trHome.title + trHome.description, /7\/24/);
  assert.match(enHome.description, /Airport delivery/);
  assert.match(enHome.description, /24\/7/);
});

// Google kept swapping "/" and "/vehicles" for "aliağa araç kiralama"
// (Search Console, Aug–Nov 2026: 66 vs 39 impressions on the same query)
// while both carried near-identical titles. The fleet page now describes the
// fleet and leaves the head term to the homepage.
test("the vehicles list no longer competes with the homepage for the head term", () => {
  for (const [home, vehicles] of [
    ["/", "/vehicles"],
    ["/en", "/en/vehicles"],
  ]) {
    const homeHead = buildHead({ path: home });
    const vehiclesHead = buildHead({ path: vehicles });
    assert.notEqual(vehiclesHead.title, homeHead.title);
    assert.notEqual(vehiclesHead.description, homeHead.description);
    assert.doesNotMatch(vehiclesHead.title, /Aliağa Araç Kiralama|Araç Kiralama|Car Rental in Aliağa/);
  }
});

test("homepage copy only promises vehicle types the fleet has", () => {
  for (const copy of [trHomeCopy, enHomeCopy, trVehiclesCopy, enVehiclesCopy]) {
    const text = JSON.stringify(copy);
    assert.doesNotMatch(text, /SUV|off-road|4 çeker|4-wheel|spor araba|sports car|hibrit|hybrid|Premium/i);
  }
});

// LOCATION_META_OVERRIDES (backend) must stay in sync with the client's
// locations.json detail.overrides, or a bot and a browser see different
// <title>/H1 for the same URL.
for (const [prefix, copy] of [
  ["", trLocationsCopy],
  ["/en", enLocationsCopy],
]) {
  for (const [slug, override] of Object.entries(copy.detail.overrides)) {
    test(`location override for ${prefix}/lokasyonlar/${slug} mirrors the client copy`, () => {
      const head = buildHead({ path: `${prefix}/lokasyonlar/${slug}`, locationName: slug, slug });
      assert.equal(head.title, override.seoTitle);
      assert.equal(head.description, override.seoDescription);
      assert.ok(head.bodyHtml.includes(`<h1>${override.heading}</h1>`));
    });
  }
}

test("Aliağa location page no longer competes with the homepage title", () => {
  for (const [home, location] of [
    ["/", "/lokasyonlar/aliaga"],
    ["/en", "/en/lokasyonlar/aliaga"],
  ]) {
    const homeHead = buildHead({ path: home });
    const locationHead = buildHead({ path: location, locationName: "Aliağa", slug: "aliaga" });
    assert.notEqual(locationHead.title, homeHead.title);
    assert.doesNotMatch(locationHead.title, /Aliağa Araç Kiralama|Car Rental in Aliağa|Aliağa Car Rental/);
  }
});

test("locations without an override keep the templated title and H1", () => {
  const tr = buildHead({ path: "/lokasyonlar/urla", locationName: "Urla", slug: "urla" });
  const en = buildHead({ path: "/en/lokasyonlar/urla", locationName: "Urla", slug: "urla" });
  assert.equal(tr.title, "Urla Araç Kiralama | Rentwin");
  assert.equal(en.title, "Urla Car Rental | Rentwin");
  assert.ok(tr.bodyHtml.includes("<h1>Urla Araç Kiralama</h1>"));
});

const samplePost = {
  title: "Kış Lastiği Rehberi",
  excerpt: "Kış aylarında kiralık araçla güvenli sürüş için bilmeniz gerekenler.",
  content: "<p>İçerik</p>",
  image: null,
  publishedAt: new Date("2026-10-01T09:00:00Z"),
  updatedAt: new Date("2026-10-05T09:00:00Z"),
};

for (const path of ["/blog/kis-lastigi-rehberi", "/en/blog/kis-lastigi-rehberi"]) {
  test(`blog post ${path} is Turkish-only and canonicalizes to the TR URL`, () => {
    const head = buildHead({ path, post: samplePost });
    const trUrl = `${SITE_URL}/blog/kis-lastigi-rehberi`;
    assert.equal(head.canonical, trUrl);
    assert.equal(head.htmlLang, "tr");
    assert.equal(head.ogLocale, "tr_TR");
    assert.equal(head.ogLocaleAlt, null);
    assert.equal(head.monolingual, true);
    assert.equal(head.robots, "index, follow");
    const article = head.jsonLd.find((block) => block["@type"] === "BlogPosting");
    assert.equal(article.inLanguage, "tr-TR");
    assert.equal(article.mainEntityOfPage, trUrl);
  });
}

test("missing blog post stays noindex without a canonical", () => {
  const head = buildHead({ path: "/en/blog/yok", postMissing: true });
  assert.equal(head.canonical, null);
  assert.equal(head.robots, "noindex, nofollow");
});

test("blog list points every post at its TR canonical URL on both routes", () => {
  const posts = [{ slug: "kis-lastigi-rehberi", title: "Kış Lastiği Rehberi" }];
  for (const path of ["/blog", "/en/blog"]) {
    const head = buildHead({ path, posts });
    const list = head.jsonLd.find((block) => block["@type"] === "ItemList");
    assert.equal(list.itemListElement[0].url, `${SITE_URL}/blog/kis-lastigi-rehberi`);
    assert.ok(head.bodyHtml.includes(`href="${SITE_URL}/blog/kis-lastigi-rehberi"`));
    assert.ok(!head.bodyHtml.includes("/en/blog/kis-lastigi-rehberi"));
  }
});

// Jaccard similarity over 3-word shingles of the visible text — the same
// rough measure used to diagnose the duplicate clusters Search Console
// reported (vehicle pages ~35-50% alike, location pages ~35%).
const visibleText = (html) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const similarity = (a, b) => {
  const shingles = (t) => {
    const w = visibleText(t).toLowerCase().split(" ");
    const s = new Set();
    for (let i = 0; i + 2 < w.length; i++) s.add(w.slice(i, i + 3).join(" "));
    return s;
  };
  const sa = shingles(a);
  const sb = shingles(b);
  let inter = 0;
  for (const x of sa) if (sb.has(x)) inter++;
  return inter / (sa.size + sb.size - inter);
};

const vehicleHead = (path, vehicle) =>
  buildHead({
    path,
    vehicle: { name: `${vehicle.brand} ${vehicle.model}`, image: null, ...vehicle },
    related: [{ id: "x1", name: "RENAULT CLİO" }],
  });

const transit = {
  brand: "FORD",
  model: "TRANSİT ÇİFT KABİN",
  transmission: "Manual",
  fuelType: "Diesel",
  modelYear: 2025,
  variants: { count: 10, minYear: 2022, maxYear: 2025, transmissions: ["Manual"], fuelTypes: ["Diesel"] },
};
const egea = {
  brand: "FIAT",
  model: "EGEA",
  transmission: "Automatic",
  fuelType: "Diesel",
  modelYear: 2024,
  variants: { count: 5, minYear: 2023, maxYear: 2026, transmissions: ["Automatic", "Manual"], fuelTypes: ["Diesel"] },
};

test("vehicle body carries model copy and a fleet-variants sentence matching the client copy", () => {
  const interpolate = (s, vars) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k]);
  for (const [path, copy, labels] of [
    ["/vehicles/e1", trVehiclesCopy, { tr: "Otomatik ve Manuel", fuel: "Dizel" }],
    ["/en/vehicles/e1", enVehiclesCopy, { tr: "Automatic and Manual", fuel: "Diesel" }],
  ]) {
    const { bodyHtml } = vehicleHead(path, egea);
    const lang = path.startsWith("/en") ? "en" : "tr";
    assert.ok(bodyHtml.includes(require("./vehicle-models").getModelCopy("FIAT", "EGEA")[lang].summary));
    assert.ok(bodyHtml.includes(interpolate(copy.details.idealForTitle, { name: "FIAT EGEA" })));
    const expected = interpolate(copy.details.variantsWithYears, {
      count: 5,
      name: "FIAT EGEA",
      years: "2023–2026",
      transmissions: labels.tr,
      fuels: labels.fuel,
    });
    assert.ok(visibleText(bodyHtml).includes(visibleText(expected)), `${path}: ${expected}`);
  }
});

test("a single-unit model gets no fleet-variants sentence", () => {
  const { bodyHtml } = vehicleHead("/vehicles/p1", {
    ...egea,
    variants: { count: 1, minYear: 2024, maxYear: 2024, transmissions: ["Automatic"], fuelTypes: ["Diesel"] },
  });
  assert.doesNotMatch(bodyHtml, /Filomuzdaki/);
});

test("pages of different vehicle models no longer read alike", () => {
  for (const prefix of ["", "/en"]) {
    const a = vehicleHead(`${prefix}/vehicles/t1`, transit).bodyHtml;
    const b = vehicleHead(`${prefix}/vehicles/e1`, egea).bodyHtml;
    assert.ok(similarity(a, b) < 0.25, `${prefix || "/"} vehicles ${(similarity(a, b) * 100).toFixed(0)}% alike`);
  }
});

const LOCATIONS = [
  ["aliaga", "Aliağa"],
  ["izmir-havalimani", "İzmir Havalimanı"],
  ["bursa", "Bursa"],
];

for (const [prefix, copy] of [
  ["", trLocationsCopy],
  ["/en", enLocationsCopy],
]) {
  test(`location bodies under ${prefix || "/"} use each location's own lead, why and how (client parity)`, () => {
    for (const [slug, name] of LOCATIONS) {
      const { bodyHtml } = buildHead({ path: `${prefix}/lokasyonlar/${slug}`, locationName: name, slug });
      const local = copy.detail.local[slug];
      const text = visibleText(bodyHtml);
      for (const line of [local.lead, ...local.why, ...local.how]) {
        assert.ok(text.includes(visibleText(line)), `${slug}: ${line}`);
      }
    }
  });

  test(`location pages under ${prefix || "/"} no longer read alike`, () => {
    const bodies = LOCATIONS.map(
      ([slug, name]) => buildHead({ path: `${prefix}/lokasyonlar/${slug}`, locationName: name, slug }).bodyHtml
    );
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const s = similarity(bodies[i], bodies[j]);
        assert.ok(s < 0.15, `${LOCATIONS[i][0]} ~ ${LOCATIONS[j][0]}: ${(s * 100).toFixed(0)}% alike`);
      }
    }
  });

  test(`the Aliağa page under ${prefix || "/"} carries its own FAQ as text and FAQPage data (client parity)`, () => {
    const head = buildHead({ path: `${prefix}/lokasyonlar/aliaga`, locationName: "Aliağa", slug: "aliaga" });
    const { faqTitle, faq } = copy.detail.local.aliaga;
    assert.ok(faq.length >= 5);
    const text = visibleText(head.bodyHtml);
    assert.ok(text.includes(visibleText(faqTitle)), faqTitle);
    for (const { q, a } of faq) {
      assert.ok(text.includes(visibleText(q)), q);
      assert.ok(text.includes(visibleText(a)), a);
    }
    const ld = head.jsonLd.find((item) => item["@type"] === "FAQPage");
    assert.deepEqual(
      ld.mainEntity.map((m) => [m.name, m.acceptedAnswer.text]),
      faq.map(({ q, a }) => [q, a])
    );
  });
}

test("the local business carries the full name, with the brand as alternateName", () => {
  const ld = autoRentalLd();
  assert.equal(ld.name, "Rentwin Araç Kiralama");
  assert.equal(ld.alternateName, "Rentwin");
});

test("business sameAs lists every live social profile", () => {
  const { business } = require("./site");
  const { sameAs } = autoRentalLd();
  const live = Object.values(business.social).filter(Boolean);
  assert.ok(live.includes("https://www.facebook.com/rentwin.aliaga"));
  for (const url of live) {
    assert.match(url, /^https:\/\//);
    assert.ok(sameAs.includes(url), `${url} missing from sameAs`);
  }
  assert.equal(sameAs.filter((u) => u === "").length, 0);
});

test("vehicle list prices are shown and marked as VAT-exclusive (client parity)", () => {
  const { vehicleLd } = require("./seo-ld");
  for (const [path, copy] of [
    ["/vehicles/e1", trVehiclesCopy],
    ["/en/vehicles/e1", enVehiclesCopy],
  ]) {
    const text = visibleText(vehicleHead(path, { ...egea, dailyPrice: 1500, monthlyPrice: 45000 }).bodyHtml);
    assert.ok(text.includes(`1.500 TL ${copy.details.plusVat}`), `${path}: daily price lacks "${copy.details.plusVat}"`);
    assert.ok(text.includes(`45.000 TL ${copy.details.plusVat}`), `${path}: monthly price lacks "${copy.details.plusVat}"`);
  }

  const { offers } = vehicleLd({ name: "FIAT EGEA", dailyPrice: 1500, path: "/vehicles/e1" });
  assert.equal(offers.price, 1500);
  assert.deepEqual(offers.priceSpecification, {
    "@type": "UnitPriceSpecification",
    price: 1500,
    priceCurrency: "TRY",
    unitCode: "DAY",
    valueAddedTaxIncluded: false,
  });
  assert.equal(vehicleLd({ name: "FIAT EGEA", path: "/vehicles/e1" }).offers.priceSpecification, undefined);
});

test("commercial landing lists a model when any of its units is commercial, once, cheapest first", () => {
  const unit = (id, brand, model, bodyType, dailyPrice, createdAt) => ({
    id, brand, model, bodyType, dailyPrice, monthlyPrice: dailyPrice * 20, createdAt,
  });
  const fleet = [
    unit("t1", "FORD", "TRANSİT ÇİFT KABİN", "BINEK", 9000, "2026-09-01"),
    unit("t2", "FORD", "TRANSİT ÇİFT KABİN ", "KAMYONET", 9000, "2026-09-05"),
    unit("f1", "FİAT", "FİORİNO", "PANELVAN_MINIBUS", 2750, "2026-09-02"),
    unit("e1", "FIAT", "EGEA", "BINEK", 3000, "2026-09-03"),
  ];
  const head = buildHead({ path: "/ticari-arac-kiralama", fleet });
  assert.equal(head.title, "Ticari Araç Kiralama Aliağa | Panelvan ve Kamyonet – Rentwin");
  assert.equal(head.canonical, `${SITE_URL}/ticari-arac-kiralama`);
  const list = head.jsonLd.find((ld) => ld["@type"] === "ItemList");
  assert.deepEqual(
    list.itemListElement.map((item) => item.url),
    [`${SITE_URL}/vehicles/f1`, `${SITE_URL}/vehicles/t1`] // t1: the model's canonical (earliest) unit
  );
  assert.ok(head.jsonLd.some((ld) => ld["@type"] === "Service"));
  assert.ok(head.jsonLd.some((ld) => ld["@type"] === "FAQPage"));
  assert.match(head.bodyHtml, /<h1>Aliağa Ticari Araç Kiralama<\/h1>/);
  assert.match(head.bodyHtml, /Günlük 2\.750 TL \+ KDV'den başlayan fiyatlar/);
  assert.doesNotMatch(head.bodyHtml, /EGEA/);

  const en = buildHead({ path: "/en/uzun-donem-arac-kiralama", fleet });
  assert.equal(en.htmlLang, "en");
  assert.match(en.bodyHtml, /<h1>Monthly &amp; Long-Term Car Rental in Aliağa<\/h1>/);
  assert.match(en.bodyHtml, /href="https:\/\/rentwin\.com\.tr\/en\/vehicles\/e1"/);
});

test("price list page renders one table row per model with its price range, in both languages", () => {
  const unit = (id, brand, model, transmission, fuelType, dailyPrice, monthlyPrice, createdAt) => ({
    id, brand, model, bodyType: "BINEK", transmission, fuelType, dailyPrice, monthlyPrice, createdAt,
  });
  const fleet = [
    unit("e2", "FIAT", "EGEA", "Automatic", "Diesel", 3000, 60000, "2026-10-01"),
    unit("e1", "FIAT", "EGEA", "Manual", "Diesel", 2500, 45000, "2026-09-01"),
    unit("o1", "OPEL", "COMBO", "Manual", "Diesel", null, null, "2026-09-02"),
    unit("t1", "FORD", "TRANSİT ÇİFT KABİN", "Manual", "Diesel", 9000, 85000, "2026-09-03"),
  ];
  const head = buildHead({ path: "/arac-kiralama-fiyatlari", fleet });
  assert.equal(head.title, "Aliağa Araç Kiralama Fiyatları | Günlük ve Aylık – Rentwin");
  assert.equal(head.canonical, `${SITE_URL}/arac-kiralama-fiyatlari`);
  assert.match(head.bodyHtml, /<h1>Aliağa Araç Kiralama Fiyatları<\/h1>/);
  assert.match(head.bodyHtml, /Günlük 2\.500 TL \+ KDV'den başlayan fiyatlar/);
  assert.match(head.bodyHtml, /<a href="https:\/\/rentwin\.com\.tr\/vehicles\/e1">FIAT EGEA<\/a><\/th><td>Otomatik, Manuel · Dizel<\/td><td>2\.500 – 3\.000 TL \+ KDV<\/td><td>45\.000 – 60\.000 TL \+ KDV<\/td>/);
  assert.match(head.bodyHtml, /OPEL COMBO<\/a><\/th><td>[^<]*<\/td><td>Fiyat için arayın<\/td>/);
  const rows = head.bodyHtml.match(/<tr><th scope="row">/g) || [];
  assert.equal(rows.length, 3);
  const list = head.jsonLd.find((ld) => ld["@type"] === "ItemList");
  assert.deepEqual(
    list.itemListElement.map((item) => item.url),
    [`${SITE_URL}/vehicles/e1`, `${SITE_URL}/vehicles/t1`, `${SITE_URL}/vehicles/o1`]
  );

  const en = buildHead({ path: "/en/arac-kiralama-fiyatlari", fleet });
  assert.equal(en.htmlLang, "en");
  assert.match(en.bodyHtml, /<h1>Car Rental Prices in Aliağa<\/h1>/);
  assert.match(en.bodyHtml, /2\.500 – 3\.000 TL \+ VAT/);
  assert.match(en.bodyHtml, /Call for a price/);
});

test("corporate landing page: own copy, regions, Manisa in areaServed, both languages", () => {
  const fleet = [
    { id: "e1", brand: "FIAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 2500, monthlyPrice: 45000, createdAt: "2026-09-01" },
    { id: "c1", brand: "FORD", model: "COURIER", bodyType: "PANELVAN_MINIBUS", dailyPrice: null, monthlyPrice: null, createdAt: "2026-09-02" },
  ];
  const head = buildHead({ path: "/kurumsal-arac-kiralama", fleet });
  assert.equal(head.title, "Kurumsal Araç Kiralama İzmir ve Manisa | Şirketlere Filo – Rentwin");
  assert.equal(head.canonical, `${SITE_URL}/kurumsal-arac-kiralama`);
  assert.match(head.bodyHtml, /<h1>Kurumsal Araç Kiralama: İzmir, Aliağa ve Manisa<\/h1>/);
  assert.match(head.bodyHtml, /<h2>Hizmet Verdiğimiz Bölgeler<\/h2><h3>Aliağa<\/h3>/);
  assert.match(head.bodyHtml, /Aylık 45\.000 TL \+ KDV'den başlayan fiyatlar/);
  assert.doesNotMatch(head.bodyHtml, /COURIER/); // no monthly price → not listed
  assert.doesNotMatch(head.bodyHtml, /7\/24|24 saat/);
  assert.match(head.bodyHtml, /href="https:\/\/rentwin\.com\.tr\/uzun-donem-arac-kiralama"/);
  const service = head.jsonLd.find((ld) => ld["@type"] === "Service");
  assert.deepEqual(service.areaServed.map((a) => a.name), ["Aliağa", "İzmir", "Manisa"]);
  assert.ok(head.jsonLd.some((ld) => ld["@type"] === "FAQPage"));

  // the long-term page points to the corporate page and lists its four hand-over places
  const longTerm = buildHead({ path: "/uzun-donem-arac-kiralama", fleet });
  assert.match(longTerm.bodyHtml, /href="https:\/\/rentwin\.com\.tr\/kurumsal-arac-kiralama">Kurumsal Araç Kiralama<\/a>/);
  assert.deepEqual(longTerm.jsonLd.find((ld) => ld["@type"] === "Service").areaServed.map((a) => a.name), ["Aliağa", "İzmir", "Manisa", "Bursa"]);
  assert.match(longTerm.bodyHtml, /<h2>Aracı Nerede Teslim Alırsınız\?<\/h2>/);
  assert.match(longTerm.bodyHtml, /href="https:\/\/rentwin\.com\.tr\/lokasyonlar\/bursa"/);
  assert.match(longTerm.bodyHtml, /24 aya kadar/);
  assert.match(longTerm.bodyHtml, /ikame araç/);

  const en = buildHead({ path: "/en/kurumsal-arac-kiralama", fleet });
  assert.equal(en.htmlLang, "en");
  assert.match(en.bodyHtml, /<h1>Corporate Car Rental: İzmir, Aliağa and Manisa<\/h1>/);
  assert.match(en.bodyHtml, /<h2>Areas We Serve<\/h2>/);
});

test("list pages carry the same card text visitors see", () => {
  const locations = buildHead({ path: "/lokasyonlar", locations: [{ name: "Foça" }, { name: "Yeni Yer" }] }).bodyHtml;
  assert.match(locations, /lokasyonlar\/foca">Foça<\/a><p>Foça'da en az 1 aylık/);
  assert.match(locations, /lokasyonlar\/yeni-yer">Yeni Yer<\/a><\/li>/);
  const blog = buildHead({ path: "/blog", posts: [{ slug: "a", title: "Başlık", excerpt: "Kısa <özet>." }] }).bodyHtml;
  assert.match(blog, /blog\/a">Başlık<\/a><p>Kısa &lt;özet&gt;\.<\/p>/);
});

test("a blog post ends with links to the other posts, on their TR URLs", () => {
  const post = {
    title: "Yazı",
    excerpt: "Özet",
    content: "<p>İçerik</p>",
    publishedAt: new Date("2026-10-01T09:00:00Z"),
    otherPosts: [{ slug: "b", title: "Başka yazı" }],
  };
  const tr = buildHead({ path: "/blog/a", post }).bodyHtml;
  assert.match(tr, /<h2>Diğer yazılar<\/h2><ul><li><a href="https:\/\/rentwin\.com\.tr\/blog\/b">Başka yazı<\/a><\/li><\/ul><\/main>$/);
  const en = buildHead({ path: "/en/blog/a", post }).bodyHtml;
  assert.match(en, /<h2>More posts<\/h2><ul><li><a href="https:\/\/rentwin\.com\.tr\/blog\/b">/);
  assert.doesNotMatch(buildHead({ path: "/blog/a", post: { ...post, otherPosts: [] } }).bodyHtml, /Diğer yazılar/);
});

test("location pages use the words people search with, not only 'araç kiralama'", () => {
  const body = (path, locationName) =>
    buildHead({ path, locationName, slug: path.split("/").pop(), fleet: [] }).bodyHtml;
  const common = [/rent a car/i, /oto kiralama/i, /araba kiralama/i, /kiralık ara/i];
  const airport = body("/lokasyonlar/izmir-havalimani", "İzmir Havalimanı");
  // Checked without a fleet: the words must be in the copy, not only in the price list heading.
  for (const term of [...common, /havaalan/i]) assert.match(airport, term);
  for (const term of common.slice(0, 3)) {
    assert.match(body("/lokasyonlar/bursa", "Bursa"), term);
  }
  for (const term of common.slice(1, 3)) assert.match(body("/lokasyonlar/manisa", "Manisa"), term);
  assert.match(body("/en/lokasyonlar/bursa", "Bursa"), /car hire/i);
});

test("search descriptions stay short enough for Google to show in full", () => {
  const pages = [
    ["/"], ["/vehicles"], ["/arac-kiralama-fiyatlari"], ["/ticari-arac-kiralama"],
    ["/cift-kabin-kamyonet-kiralama"], ["/uzun-donem-arac-kiralama"], ["/kurumsal-arac-kiralama"], ["/depozitosuz-arac-kiralama"],
    ["/sss"], ["/about"], ["/contact"], ["/kampanyalar"], ["/lokasyonlar"],
    ...["aliaga", "manisa", "izmir-havalimani", "bursa", "foca", "candarli"].map((slug) => [
      `/lokasyonlar/${slug}`,
      { slug, locationName: slug },
    ]),
  ];
  for (const [path, extra] of pages) {
    for (const url of [path, path === "/" ? "/en" : `/en${path}`]) {
      const { description } = buildHead({ path: url, fleet: [], ...extra });
      assert.ok(description, `${url} has a description`);
      assert.ok(description.length <= 160, `${url}: ${description.length} characters`);
    }
  }
});

test("/cift-kabin-kamyonet-kiralama leads with the double cab, offers panel vans and leaves other trucks out", () => {
  const fleet = [
    { id: "v1", brand: "FİAT", model: "FİORİNO", bodyType: "PANELVAN_MINIBUS", dailyPrice: 2750, monthlyPrice: 40000, createdAt: "2026-09-02" },
    { id: "k1", brand: "FORD", model: "TRANSİT ÇİFT KABİN", bodyType: "KAMYONET", dailyPrice: 4500, monthlyPrice: 80000, createdAt: "2026-09-02" },
    { id: "k2", brand: "İSUZU", model: "NPR3D", bodyType: "PANELVAN_MINIBUS", dailyPrice: 9000, monthlyPrice: 110000, createdAt: "2026-09-02" },
    { id: "b1", brand: "FİAT", model: "EGEA", bodyType: "BINEK", dailyPrice: 2500, monthlyPrice: 47500, createdAt: "2026-09-02" },
  ];
  const { bodyHtml, canonical } = buildHead({ path: "/cift-kabin-kamyonet-kiralama", fleet });
  assert.equal(canonical, `${SITE_URL}/cift-kabin-kamyonet-kiralama`);
  assert.ok(bodyHtml.indexOf("TRANSİT ÇİFT KABİN</a>") < bodyHtml.indexOf("FİORİNO</a>"));
  assert.doesNotMatch(bodyHtml, /NPR3D|EGEA/);
  // The "from" price is the truck's, not the cheaper van's.
  assert.match(bodyHtml, /Günlük 4\.500 TL/);
  assert.doesNotMatch(bodyHtml, /7\/24|24 saat|gece/i);
  // The commercial page links here from its double-cab card.
  assert.ok(buildHead({ path: "/ticari-arac-kiralama", fleet }).bodyHtml.includes(`href="${SITE_URL}/cift-kabin-kamyonet-kiralama"`));
  assert.match(buildHead({ path: "/en/cift-kabin-kamyonet-kiralama", fleet }).bodyHtml, /<h1>Double-Cab Pickup Truck Rental/);
});
