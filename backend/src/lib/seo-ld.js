// Backend port of src/utils/seo.js + the per-route <head> copy that lives in the
// page components' usePageMeta(...) calls and the i18n locale files
// (src/i18n/locales/{tr,en}/*.json). Used only by the bot prerender
// (modules/prerender) so crawlers and social scrapers that do not run JS get the
// same title / description / canonical / OG tags / JSON-LD a browser ends up
// with after React hydrates — in either language: everything here is
// locale-aware off the request path's "/en" prefix (see lib/site.js
// localeFromPath/localizePath/stripLocalePrefix, mirroring
// src/i18n/locale-routing.js).
//
// KEEP IN SYNC with the frontend. When you change a page's seoTitle /
// seoDescription in a locale file, or a JSON-LD shape in src/utils/seo.js,
// mirror it here — in BOTH the tr and en copies below.
//
// One real limitation: admin-authored content (a campaign's own title/
// description, a vehicle's free-text color) has no English translation
// anywhere in the system, so it stays Turkish even inside an /en/* page —
// only the surrounding page chrome (titles, labels, breadcrumbs) is bilingual.

const { SITE_URL, business, offices, slugify, localeFromPath, localizePath, stripLocalePrefix } = require("./site");
const {
  getModelCopy,
  groupFleetByModel,
  modelKey,
  prettyModelName,
  splitFleetByUse,
  summarizeFleetPrices,
  vehicleSeoText,
} = require("./vehicle-models");
const HOME_COPY = {
  tr: require("../../../src/i18n/locales/tr/home.json"),
  en: require("../../../src/i18n/locales/en/home.json"),
};
const PRIVACY_POLICY_COPY = {
  tr: require("../../../src/i18n/locales/tr/common.json").privacyPolicy,
  en: require("../../../src/i18n/locales/en/common.json").privacyPolicy,
};
// Service landing pages — read straight from the frontend locale files, so
// there is no second copy of this text to keep in sync.
const LANDING_COPY = {
  tr: require("../../../src/i18n/locales/tr/landing.json"),
  en: require("../../../src/i18n/locales/en/landing.json"),
};
const NAV_COPY = {
  tr: require("../../../src/i18n/locales/tr/common.json").nav,
  en: require("../../../src/i18n/locales/en/common.json").nav,
};
const FOOTER_COPY = {
  tr: require("../../../src/i18n/locales/tr/footer.json"),
  en: require("../../../src/i18n/locales/en/footer.json"),
};
const CARD_COPY = {
  tr: require("../../../src/i18n/locales/tr/vehicles.json").card,
  en: require("../../../src/i18n/locales/en/vehicles.json").card,
};

const ORG_ID = `${SITE_URL}/#organization`;
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

/* ------------------------------------------------------------------ JSON-LD */

// reviewSummary: { count, average } | null (null until the first approved
// review exists — Google's guidance is to never emit AggregateRating with
// zero reviews). reviews: latest approved Review rows (already name-masked
// by reviews/reviews.shared.js), used to embed individual Review nodes.
const autoRentalLd = ({ reviewSummary, reviews } = {}) => ({
  "@context": "https://schema.org",
  "@type": "AutoRental",
  "@id": ORG_ID,
  name: business.businessName,
  alternateName: business.name,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo_full.png`,
  image: `${SITE_URL}/logo_full.png`,
  // Was only in the now-deleted static index.html AutoRental block — restored
  // here so nothing regresses now that this is the only place it's rendered.
  description:
    "Aliağa ve İzmir'de bakımlı filodan uygun fiyatlı araç kiralama. Şeffaf fiyat, sorunsuz teslimat.",
  email: business.email,
  telephone: business.phoneE164,
  address: {
    "@type": "PostalAddress",
    streetAddress: business.streetAddress,
    addressLocality: business.addressLocality,
    addressRegion: business.addressRegion,
    postalCode: business.postalCode,
    addressCountry: business.addressCountry,
  },
  ...(business.geo
    ? {
        geo: {
          "@type": "GeoCoordinates",
          latitude: business.geo.latitude,
          longitude: business.geo.longitude,
        },
      }
    : {}),
  hasMap: business.mapUrl,
  areaServed: [
    { "@type": "City", name: "Aliağa" },
    { "@type": "State", name: "İzmir" },
    { "@type": "Country", name: "Türkiye" },
  ],
  priceRange: "₺₺",
  currenciesAccepted: "TRY",
  openingHoursSpecification: business.openingHours.map((slot) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: slot.days,
    opens: slot.opens,
    closes: slot.closes,
  })),
  ...(business.sameAs.length ? { sameAs: business.sameAs } : {}),
  ...(reviewSummary
    ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: reviewSummary.average,
          reviewCount: reviewSummary.count,
          bestRating: 5,
          worstRating: 1,
        },
      }
    : {}),
  ...(reviews && reviews.length ? { review: reviews.map(reviewLd) } : {}),
});

// A further office of the same business (lib/site.js `offices`, keyed by
// Location slug): its own AutoRental node on that office's location page,
// tied to the head-office entity above via parentOrganization. Same phone,
// e-mail and 24/7 hours as Aliağa. No geo until Google places the address
// exactly. Mirrors src/utils/seo.js officeLd. null for a slug with no office.
const officeLd = (slug, locale = "tr") => {
  const office = offices[slug];
  if (!office) return null;
  return {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    "@id": `${SITE_URL}/lokasyonlar/${slug}#office`,
    name: `${business.businessName} ${office.name}`,
    url: `${SITE_URL}${localizePath(`/lokasyonlar/${slug}`, locale)}`,
    image: `${SITE_URL}/logo_full.png`,
    email: business.email,
    telephone: business.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: office.streetAddress,
      addressLocality: office.addressLocality,
      addressRegion: office.addressRegion,
      postalCode: office.postalCode,
      addressCountry: office.addressCountry,
    },
    areaServed: { "@type": "City", name: office.name },
    priceRange: "₺₺",
    currenciesAccepted: "TRY",
    openingHoursSpecification: business.openingHours.map((slot) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: slot.days,
      opens: slot.opens,
      closes: slot.closes,
    })),
    parentOrganization: { "@id": ORG_ID },
  };
};

const webSiteLd = (locale = "tr") => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}${localizePath("/", locale)}`,
  name: business.name,
  inLanguage: locale === "en" ? "en-US" : "tr-TR",
  publisher: { "@id": ORG_ID },
});

const breadcrumbLd = (items, locale = "tr") => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    ...(item.path ? { item: `${SITE_URL}${localizePath(item.path, locale)}` } : {}),
  })),
});

const faqLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
});

// A listing page's contents. `itemListElement` is a ready array of ListItem
// objects (summary form: position + url to each item's own page; or plain
// position + name when the items have no detail page).
const itemListLd = ({ name, itemListElement }) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: itemListElement.length,
  itemListElement,
});

// A service landing page — mirrors src/utils/seo.js serviceLd.
const serviceLd = ({ name, serviceType, description, path, locale = "tr", areaServed = ["Aliağa", "İzmir"] }) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  serviceType,
  description,
  url: `${SITE_URL}${localizePath(path, locale)}`,
  provider: { "@type": "AutoRental", "@id": ORG_ID, name: business.businessName },
  areaServed: areaServed.map((city) => ({ "@type": "City", name: city })),
});

const vehicleLd = ({ name, brand, model, image, transmission, fuelType, modelYear, color, dailyPrice, path, locale = "tr" }) => ({
  "@context": "https://schema.org",
  "@type": "Car",
  name,
  ...(brand ? { brand: { "@type": "Brand", name: brand } } : {}),
  ...(model ? { model } : {}),
  ...(image ? { image } : {}),
  ...(transmission ? { vehicleTransmission: transmission } : {}),
  ...(fuelType ? { fuelType } : {}),
  ...(modelYear ? { vehicleModelDate: String(modelYear) } : {}),
  ...(color ? { color } : {}),
  itemCondition: "https://schema.org/UsedCondition",
  url: `${SITE_URL}${localizePath(path, locale)}`,
  offers: {
    "@type": "Offer",
    availability: "https://schema.org/InStock",
    priceCurrency: "TRY",
    // List prices (daily and monthly) are VAT-exclusive; the page shows "+ KDV".
    ...(dailyPrice
      ? {
          price: dailyPrice,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: dailyPrice,
            priceCurrency: "TRY",
            unitCode: "DAY",
            valueAddedTaxIncluded: false,
          },
        }
      : {}),
    businessFunction: "https://schema.org/LeaseOut",
    seller: { "@id": ORG_ID },
  },
});

// Blog posts are Turkish-only (no translation fields on BlogPost), so the
// article always points at its TR URL — the same URL both /blog/:slug and
// /en/blog/:slug canonicalize to.
const articleLd = ({ title, excerpt, image, publishedAt, updatedAt, path }) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: title,
  description: excerpt,
  inLanguage: "tr-TR",
  ...(image ? { image } : {}),
  datePublished: new Date(publishedAt).toISOString(),
  dateModified: new Date(updatedAt || publishedAt).toISOString(),
  author: { "@id": ORG_ID },
  publisher: { "@id": ORG_ID },
  mainEntityOfPage: `${SITE_URL}${path}`,
});

// Embedded inside autoRentalLd()'s `review` array — never emitted on its own.
const reviewLd = ({ name, rating, body, createdAt }) => ({
  "@type": "Review",
  author: { "@type": "Person", name },
  reviewRating: { "@type": "Rating", ratingValue: rating, bestRating: 5, worstRating: 1 },
  reviewBody: body,
  datePublished: new Date(createdAt).toISOString(),
});

/* --------------------------------------------------- per-route <head> copy  */
// Mirrors src/i18n/locales/{tr,en}/{home,vehicles,locations,about,contact,faq}.json
// and locales/{tr,en}/common.json (privacyPolicy + nav labels).

const NAV = {
  tr: { home: "Ana Sayfa", vehicles: "Araçlar" },
  en: { home: "Home", vehicles: "Vehicles" },
};

const FAQ_ITEMS = {
  tr: [
    {
      q: "Araç kiralamak için kaç yaşında olmalıyım?",
      a: "Araç kiralayabilmek için en az 25 yaşında olmanız ve en az 3 yıllık sürücü belgesine sahip olmanız gerekir.",
    },
    {
      q: "Kiralama için hangi belgeler gerekli?",
      a: "Geçerli bir sürücü belgesi ve T.C. kimlik kartı (yabancı uyruklular için pasaport) yeterlidir; kredi kartı şart değildir.",
    },
    {
      q: "Depozito alıyor musunuz?",
      a: "Hayır. Rentwin'de araç kiralarken depozito talep etmiyoruz.",
    },
    {
      q: "Kilometre sınırı var mı?",
      a: "Günlük kiralamalarda kilometre limiti 300 km'dir. Daha uzun yolculuklar için sınırsız kilometre seçeneğini rezervasyon sırasında talep edebilirsiniz. Limiti aşan her kilometre 6 TL üzerinden ücretlendirilir.",
    },
    {
      q: "Yakıt politikanız nedir?",
      a: "Araçlar, deposu ne kadar dolu teslim edildiyse aynı seviyede iade edilmelidir. Eksik yakıt, sözleşmedeki birim fiyat üzerinden faturaya yansıtılır.",
    },
    {
      q: "Köprü ve otoyol (HGS / OGS) geçişleri nasıl ücretlendirilir?",
      a: "Kiralama süresi boyunca yapılan HGS / OGS geçişleri, araç iadesinden sonra sistem üzerinden sorgulanır ve tespit edilen tutar tarafınıza fatura edilir.",
    },
    {
      q: "Aracı başka bir şehirde teslim edebilir miyim?",
      a: "Evet, farklı lokasyonda teslim (tek yön kiralama) mümkündür. Bu hizmet için sözleşmeye tek yön ücreti eklenir; detaylar için bizimle iletişime geçin.",
    },
    {
      q: "Havalimanına teslim yapıyor musunuz?",
      a: "Evet. İzmir Adnan Menderes Havalimanı'na araç teslimi ve karşılama hizmeti veriyoruz. Talebinizi rezervasyon sırasında belirtmeniz yeterli. Belirttiğiniz bir adrese teslim ise en az 1 aylık kiralamalarda yapılır.",
    },
    {
      q: "Sözleşmeye ek sürücü ekleyebilir miyim?",
      a: "Evet. Aracı kullanacak tüm sürücüler sözleşmede yer almalıdır ve her biri asgari yaş ile ehliyet süresi şartlarını sağlamalıdır.",
    },
    {
      q: "Rezervasyonumu nasıl iptal eder veya değiştiririm?",
      a: "Rezervasyonunuzu telefon, e-posta veya WhatsApp üzerinden iptal edebilir ya da tarih / araç değişikliği talep edebilirsiniz. Alış saatine 24 saatten fazla süre varken yapılan iptaller ücretsizdir.",
    },
    {
      q: "Kaza veya arıza durumunda ne yapmalıyım?",
      a: "Önce güvenliğinizi sağlayın, kaza durumunda kaza tespit tutanağı düzenleyin ve 7/24 yol yardım hattımızı arayın. Ekibimiz süreç boyunca size yardımcı olur.",
    },
    {
      q: "Araçları yurt dışına çıkarabilir miyim?",
      a: "Hayır. Rentwin araçları Türkiye sınırları dışına çıkarılamaz.",
    },
    {
      q: "Hangi ödeme yöntemlerini kabul ediyorsunuz?",
      a: "Nakit, kredi kartı ve havale / EFT ile ödeme yapabilirsiniz.",
    },
  ],
  en: [
    {
      q: "What is the minimum age to rent a car?",
      a: "You must be at least 25 years old and have held a driving licence for at least 3 years.",
    },
    {
      q: "Which documents do I need to rent?",
      a: "A valid driving licence and a national ID card (passport for non-Turkish citizens). A credit card is not required.",
    },
    {
      q: "Do you take a deposit?",
      a: "No. Rentwin does not require a deposit when you rent a car.",
    },
    {
      q: "Is there a mileage limit?",
      a: "Daily rentals have a 300 km mileage limit. For longer trips you can request the unlimited-mileage option when booking. Every kilometre over the limit is charged at 6 TL.",
    },
    {
      q: "What is your fuel policy?",
      a: "Return the car with the fuel at the same level it was handed over. Any shortfall is billed at the unit price stated in the rental agreement.",
    },
    {
      q: "How are bridge and motorway (HGS / OGS) tolls charged?",
      a: "Tolls incurred during the rental are queried through the system after the car is returned, and the amount found is invoiced to you.",
    },
    {
      q: "Can I drop the car off in another city?",
      a: "Yes, one-way rentals are possible. A one-way fee is added to the agreement for this; contact us for the details.",
    },
    {
      q: "Do you deliver to the airport?",
      a: "Yes. We deliver cars to İzmir Adnan Menderes Airport with a meet-and-greet service — just note the request when booking. Delivery to an address you specify is available on rentals of at least 1 month.",
    },
    {
      q: "Can I add an extra driver to the agreement?",
      a: "Yes. Every driver who will use the car must be listed on the agreement and must each meet the minimum age and licence requirements.",
    },
    {
      q: "How do I cancel or change my reservation?",
      a: "You can cancel your reservation, or request a date / vehicle change, by phone, e-mail or WhatsApp. Cancellations made more than 24 hours before pick-up are free of charge.",
    },
    {
      q: "What should I do in an accident or breakdown?",
      a: "Make sure you are safe first, file an accident report if there is a collision, and call our 24/7 roadside assistance line. Our team will help you through the process.",
    },
    {
      q: "Can I take the car outside Turkey?",
      a: "No. Rentwin vehicles may not be taken outside Turkey's borders.",
    },
    {
      q: "Which payment methods do you accept?",
      a: "Cash, credit card and bank transfer.",
    },
  ],
};

/* --------------------------------------------- /kampanyalar crawler body  */
// Mirrors src/i18n/locales/{tr,en}/campaigns.json and the markup of
// src/pages/common/campaigns/page.jsx + campaign-card.jsx. The prerender drops
// this inside #root so JS-less crawlers and social scrapers read real page
// chrome instead of an empty SPA shell. Each *campaign*'s own title/
// description is admin-authored Turkish content with no translation anywhere
// in the system, so it stays Turkish even in the English chrome — see the
// file-top note. KEEP IN SYNC with the locale files.

const CAMPAIGNS_COPY = {
  tr: {
    pageTitle: "Kampanyalar",
    intro:
      "Rentwin'in güncel kiralama kampanyaları ve indirim fırsatları burada. Detayları inceleyin, avantajlı fiyatlarla aracınızı ayırtın.",
    empty: "Şu anda yayında olan bir kampanya bulunmuyor. Yeni fırsatlar için takipte kalın.",
    cta: "Detaylar",
    validUntil: (date) => `${date} tarihine kadar geçerli`,
    validBetween: (start, end) => `${start} – ${end} arası geçerli`,
  },
  en: {
    pageTitle: "Campaigns",
    intro:
      "Rentwin's current rental campaigns and discount deals are here. Check the details and book your car at advantageous prices.",
    empty: "There are no active campaigns right now. Stay tuned for new deals.",
    cta: "Details",
    validUntil: (date) => `Valid until ${date}`,
    validBetween: (start, end) => `Valid ${start} – ${end}`,
  },
};

const htmlEsc = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatDate = (value, locale) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR");
};

const campaignValidity = ({ startsAt, endsAt }, locale) => {
  const copy = CAMPAIGNS_COPY[locale];
  if (startsAt && endsAt) return copy.validBetween(formatDate(startsAt, locale), formatDate(endsAt, locale));
  if (endsAt) return copy.validUntil(formatDate(endsAt, locale));
  return "";
};

// campaigns: [{ title, description, image, ctaLabel, ctaUrl, startsAt, endsAt }]
const renderCampaignsBody = (campaigns = [], locale = "tr") => {
  const copy = CAMPAIGNS_COPY[locale];
  const cards = campaigns
    .map((c) => {
      const validity = campaignValidity(c, locale);
      let cta = "";
      if (c.ctaUrl && /^https?:\/\//i.test(c.ctaUrl)) {
        cta = `<a href="${htmlEsc(c.ctaUrl)}" rel="noopener nofollow">${htmlEsc(c.ctaLabel || copy.cta)}</a>`;
      } else if (c.ctaUrl && c.ctaUrl.startsWith("/")) {
        cta = `<a href="${htmlEsc(SITE_URL + localizePath(c.ctaUrl, locale))}">${htmlEsc(c.ctaLabel || copy.cta)}</a>`;
      }
      return (
        "<li><article>" +
        `<h2>${htmlEsc(c.title)}</h2>` +
        (validity ? `<p>${htmlEsc(validity)}</p>` : "") +
        `<p>${htmlEsc(c.description)}</p>` +
        (c.image ? `<img src="${htmlEsc(c.image)}" alt="${htmlEsc(c.title)}" loading="lazy" />` : "") +
        cta +
        "</article></li>"
      );
    })
    .join("");
  return (
    `<main><h1>${htmlEsc(copy.pageTitle)}</h1>` +
    `<p>${htmlEsc(copy.intro)}</p>` +
    (cards ? `<ul>${cards}</ul>` : `<p>${htmlEsc(copy.empty)}</p>`) +
    "</main>"
  );
};

/* --------------------------------------- /vehicles/:id crawler body  */
// Every other route's #root ships empty to a JS-less crawler (see the
// ROOT_OPEN comment in modules/prerender/prerender.controller.js) — fine for
// a bot that renders JS (modern Googlebot does, in a second pass), but a
// pile of identically-empty bodies differing only by <head> tags is exactly
// what makes near-duplicate-content heuristics fold distinct vehicle/location
// pages into one another before that render pass ever happens. This renders
// real text for the two page types that matter most for that (vehicle
// detail, location detail) — mirrors src/components/common/vehicles/
// details-panel/details-panel.jsx + src/pages/common/vehicles/details/page.jsx
// and src/i18n/locales/{tr,en}/vehicles.json `details.*`. KEEP IN SYNC.

const TRANSMISSION_LABELS = {
  tr: { Manual: "Manuel", SemiAutomatic: "Yarı Otomatik", Automatic: "Otomatik" },
  en: { Manual: "Manual", SemiAutomatic: "Semi-Automatic", Automatic: "Automatic" },
};
const FUEL_LABELS = {
  tr: { Diesel: "Dizel", Gasoline: "Benzin", Hybrid: "Hibrit", Electricity: "Elektrik", LPG: "LPG", CNG: "CNG", Hydrogen: "Hidrojen" },
  en: { Diesel: "Diesel", Gasoline: "Gasoline", Hybrid: "Hybrid", Electricity: "Electricity", LPG: "LPG", CNG: "CNG", Hydrogen: "Hydrogen" },
};

const VEHICLE_DETAIL_COPY = {
  tr: {
    highlightsTitle: "Öne Çıkan Özellikler",
    modelLabel: "Model",
    transmissionLabel: "Vites",
    fuelLabel: "Yakıt Tipi",
    dailyPriceLabel: "Günlük Fiyat",
    monthlyPriceLabel: "Aylık Fiyat",
    vatSuffix: "+ KDV",
    relatedTitle: "Benzer Araçlar",
    idealForTitle: (name) => `${name} kimler için uygun?`,
    fleetTitle: (name) => `Filomuzdaki ${name} araçlar`,
    variants: ({ count, name, years, transmissions, fuels }) =>
      `Rentwin filosunda ${count} adet ${name} bulunuyor${years ? `: ${years} model` : ""}, ${transmissions} vites ve ${fuels} yakıt seçenekleriyle. Rezervasyonda müsait olan aracı seçebilirsiniz.`,
    description: ({ brand, model, transmission, fuel }) =>
      `${brand} ${model}, Rentwin filosunda ${transmission} vites ve ${fuel} yakıt seçeneğiyle hizmetinizde. Aliağa ve İzmir genelinde teslim alınabilen bu araç, bakımları tamamlanmış ve kullanıma hazır durumdadır.`,
    descriptionWithYear: ({ year, brand, model, transmission, fuel }) =>
      `${year} model ${brand} ${model}, Rentwin filosunda ${transmission} vites ve ${fuel} yakıt seçeneğiyle hizmetinizde. Aliağa ve İzmir genelinde teslim alınabilen bu araç, bakımları tamamlanmış ve kullanıma hazır durumdadır.`,
  },
  en: {
    highlightsTitle: "Key Features",
    modelLabel: "Model",
    transmissionLabel: "Transmission",
    fuelLabel: "Fuel Type",
    dailyPriceLabel: "Daily Price",
    monthlyPriceLabel: "Monthly Price",
    vatSuffix: "+ VAT",
    relatedTitle: "Similar Vehicles",
    idealForTitle: (name) => `Who is the ${name} for?`,
    fleetTitle: (name) => `${name} in our fleet`,
    variants: ({ count, name, years, transmissions, fuels }) =>
      `The Rentwin fleet has ${count} ${name} vehicles${years ? ` (${years} models)` : ""}, with ${transmissions} transmission and ${fuels} fuel. You can choose whichever unit is available when you book.`,
    description: ({ brand, model, transmission, fuel }) =>
      `The ${brand} ${model} is part of the Rentwin fleet, available with ${transmission} transmission and ${fuel} fuel. Available for pickup across Aliağa and İzmir, this vehicle is fully serviced and ready to drive.`,
    descriptionWithYear: ({ year, brand, model, transmission, fuel }) =>
      `The ${year} ${brand} ${model} is part of the Rentwin fleet, available with ${transmission} transmission and ${fuel} fuel. Available for pickup across Aliağa and İzmir, this vehicle is fully serviced and ready to drive.`,
  },
};

// The "N units of this model: 2022–2025, Manual and Automatic …" sentence —
// only when the fleet holds more than one unit of the model (for a single
// unit the description above already says it all). Mirrors
// details-panel.jsx's formatVariants. variants: lib/vehicle-models.js
// summarizeVariants() output.
const formatVariants = (variants, name, locale = "tr") => {
  if (!variants || variants.count < 2) return "";
  const list = new Intl.ListFormat(locale === "en" ? "en" : "tr", { type: "conjunction" });
  const years =
    variants.minYear == null
      ? ""
      : variants.minYear === variants.maxYear
        ? String(variants.minYear)
        : `${variants.minYear}–${variants.maxYear}`;
  return VEHICLE_DETAIL_COPY[locale].variants({
    count: variants.count,
    name,
    years,
    transmissions: list.format(variants.transmissions.map((t) => TRANSMISSION_LABELS[locale][t] || t)),
    fuels: list.format(variants.fuelTypes.map((f) => FUEL_LABELS[locale][f] || f)),
  });
};

// vehicle: { name, brand, model, transmission, fuelType, modelYear, variants }
// (raw enum values, labeled here); related: [{ id, name }] — other models'
// canonical pages, same purpose as the frontend's "Benzer Araçlar" section
// (internal link discovery for a crawler that never runs the client fetch).
const renderVehicleDetailBody = ({ vehicle, related = [] }, locale = "tr") => {
  const copy = VEHICLE_DETAIL_COPY[locale];
  const transmissionLabel = TRANSMISSION_LABELS[locale][vehicle.transmission] || vehicle.transmission || "";
  const fuelLabel = FUEL_LABELS[locale][vehicle.fuelType] || vehicle.fuelType || "";
  const descArgs = {
    brand: vehicle.brand,
    model: vehicle.model,
    year: vehicle.modelYear,
    transmission: transmissionLabel,
    fuel: fuelLabel,
  };
  const description = vehicle.modelYear ? copy.descriptionWithYear(descArgs) : copy.description(descArgs);
  const name = `${vehicle.brand} ${vehicle.model}`.trim();
  // Model-level copy (lib/vehicle-models.js MODEL_COPY) — what makes one
  // model's page read differently from another's.
  const modelCopy = getModelCopy(vehicle.brand, vehicle.model)?.[locale];
  const modelSection = modelCopy
    ? `<p>${htmlEsc(modelCopy.summary)}</p>` +
      `<h2>${htmlEsc(copy.idealForTitle(name))}</h2>` +
      `<ul>${modelCopy.idealFor.map((i) => `<li>${htmlEsc(i)}</li>`).join("")}</ul>`
    : "";
  const variantsText = formatVariants(vehicle.variants, name, locale);
  const fleetSection = variantsText ? `<h2>${htmlEsc(copy.fleetTitle(name))}</h2><p>${htmlEsc(variantsText)}</p>` : "";
  const relatedList = related.length
    ? `<h2>${htmlEsc(copy.relatedTitle)}</h2><ul>${related
        .map(
          (r) =>
            `<li><a href="${htmlEsc(`${SITE_URL}${localizePath(`/vehicles/${r.id}`, locale)}`)}">${htmlEsc(r.name)}</a></li>`
        )
        .join("")}</ul>`
    : "";
  const priceItems =
    (vehicle.dailyPrice
      ? `<li>${htmlEsc(copy.dailyPriceLabel)}: ${htmlEsc(`${Number(vehicle.dailyPrice).toLocaleString("tr-TR")} TL ${copy.vatSuffix}`)}</li>`
      : "") +
    (vehicle.monthlyPrice
      ? `<li>${htmlEsc(copy.monthlyPriceLabel)}: ${htmlEsc(`${Number(vehicle.monthlyPrice).toLocaleString("tr-TR")} TL ${copy.vatSuffix}`)}</li>`
      : "");

  return (
    `<main><h1>${htmlEsc(vehicle.name)}</h1>` +
    `<p>${htmlEsc(description)}</p>` +
    modelSection +
    `<h2>${htmlEsc(copy.highlightsTitle)}</h2>` +
    "<ul>" +
    `<li>${htmlEsc(copy.modelLabel)}: ${htmlEsc(`${vehicle.brand} ${vehicle.model}`.trim())}</li>` +
    `<li>${htmlEsc(copy.transmissionLabel)}: ${htmlEsc(transmissionLabel)}</li>` +
    `<li>${htmlEsc(copy.fuelLabel)}: ${htmlEsc(fuelLabel)}</li>` +
    priceItems +
    "</ul>" +
    fleetSection +
    relatedList +
    "</main>"
  );
};

/* ------------------------------------- /lokasyonlar/:slug crawler body  */
// Mirrors src/pages/common/locations/details/page.jsx +
// src/i18n/locales/{tr,en}/locations.json `detail.*`. KEEP IN SYNC.

const LOCATIONS_COPY = {
  tr: {
    heading: (n) => `${n} Araç Kiralama`,
    lead: (n) =>
      `${n} bölgesinde araç mı kiralamak istiyorsunuz? Rentwin'in bakımlı filosuyla ${n} ve çevresinde şehir içi, iş ve tatil seyahatleriniz için doğru aracı kolayca bulabilirsiniz. Şeffaf fiyatlandırma, sorunsuz teslimat ve 7/24 destek.`,
    whyTitle: (n) => `${n} için neden Rentwin?`,
    why: (n) => [
      "Bakımlı ve sigortalı geniş araç filosu",
      "Ek ücret sürprizi olmayan şeffaf fiyatlandırma",
      `${n} için teslimat noktası rezervasyonla belirlenir`,
      "Online rezervasyon ve esnek iptal koşulları",
    ],
    howTitle: (n) => `${n} lokasyonundan kiralama nasıl işler?`,
    how: (n) => [
      `Alış–bırakış tarih ve saatlerinizi seçip ${n} için müsait araçları listeleyin.`,
      "Aracınızı ve ek hizmetleri (havalimanı karşılama, tek yön kiralama, ek sürücü) belirleyip rezervasyonu oluşturun.",
      `${n} için belirlenen teslimat noktasında kimlik ve ehliyetinizle aracınızı teslim alın; depozito talep edilmez.`,
    ],
  },
  en: {
    heading: (n) => `Car Rental in ${n}`,
    lead: (n) =>
      `Looking to rent a car in ${n}? With Rentwin's well-kept fleet you can easily find the right vehicle for city, business, and holiday trips in and around ${n}. Transparent pricing, smooth handover, and 24/7 support.`,
    whyTitle: (n) => `Why Rentwin for ${n}?`,
    why: (n) => [
      "A large fleet of maintained, insured vehicles",
      "Transparent pricing with no surprise fees",
      `The handover point in ${n} is agreed when you book`,
      "Online booking with flexible cancellation",
    ],
    howTitle: (n) => `How does renting from ${n} work?`,
    how: (n) => [
      `Choose your pick-up and drop-off dates and times to list the cars available at ${n}.`,
      "Select your car and any extras (airport meet-and-greet, one-way rental, additional driver) and place the booking.",
      `Receive your car at the agreed handover point in ${n} with your ID and licence — no deposit required.`,
    ],
  },
};

// Per-slug copy — read straight from locations.json `detail.local.*` (no
// hand-kept mirror any more). `lead`, `why` and
// `how` replace LOCATIONS_COPY's shared template for that slug: with only the
// city name swapped in, the location pages were ~35% identical and Search
// Console folded Aliağa and İzmir Havalimanı into Bursa ("Duplicate, Google
// chose different canonical than user").
const LOCATIONS_JSON = {
  tr: require("../../../src/i18n/locales/tr/locations.json").detail,
  en: require("../../../src/i18n/locales/en/locations.json").detail,
};
const LOCATION_LOCAL_COPY = { tr: LOCATIONS_JSON.tr.local, en: LOCATIONS_JSON.en.local };

// Per-slug <title> / description / H1 overrides — read from
// src/i18n/locales/{tr,en}/locations.json detail.overrides. Aliağa is the
// home office and the homepage already targets "Aliağa Araç Kiralama" (see
// STATIC_META "/"); with the same title + H1 on /lokasyonlar/aliaga the two
// pages competed for one query. The Aliağa page now aims at the office
// itself (address, opening hours, pick-up) and leaves the head term to "/".
const LOCATION_META_OVERRIDES = Object.fromEntries(
  ["tr", "en"].map((locale) => [
    locale,
    Object.fromEntries(
      Object.entries(LOCATIONS_JSON[locale].overrides).map(([slug, o]) => [
        slug,
        { title: o.seoTitle, description: o.seoDescription, heading: o.heading },
      ])
    ),
  ])
);

// An office page (Manisa): cars and commercial vehicles that can be brought
// there, each linked to its model page with its lowest daily price. Switched
// on by detail.local.<slug>.fleetTitle. Mirrors the client page.
const renderLocationFleet = (local, fleet, locale) => {
  if (!local?.fleetTitle || !fleet?.length) return "";
  const period = local.fleetPeriod || "daily";
  const groups = Object.entries(splitFleetByUse(fleet))
    .map(([group, rows]) => [group, rows.filter((row) => row[period])])
    .filter(([, rows]) => rows.length > 0);
  if (!groups.length) return "";
  const labels = LOCATIONS_JSON[locale].fleet;
  const priceLabel = period === "monthly" ? labels.fromMonthly : labels.from;
  return (
    `<h2>${htmlEsc(local.fleetTitle)}</h2>` +
    (local.fleetIntro ? `<p>${htmlEsc(local.fleetIntro)}</p>` : "") +
    groups
      .map(
        ([group, rows]) =>
          `<h3>${htmlEsc(labels[group])}</h3><ul>` +
          rows
            .map(
              (row) =>
                `<li><a href="${htmlEsc(`${SITE_URL}${localizePath(`/vehicles/${row.id}`, locale)}`)}">${htmlEsc(prettyModelName(row.name, ""))}</a> ` +
                `${htmlEsc(priceLabel.replace("{{price}}", Number(row[period].min).toLocaleString("tr-TR")))}</li>`
            )
            .join("") +
          "</ul>"
      )
      .join("")
  );
};

const renderLocationDetailBody = ({ locationName, slug, fleet }, locale = "tr") => {
  const copy = LOCATIONS_COPY[locale];
  const local = LOCATION_LOCAL_COPY[locale][slug];
  const override = LOCATION_META_OVERRIDES[locale][slug];
  const list = (items) => `<ul>${items.map((i) => `<li>${htmlEsc(i)}</li>`).join("")}</ul>`;
  const steps = (items) => `<ol>${items.map((i) => `<li>${htmlEsc(i)}</li>`).join("")}</ol>`;
  return (
    `<main><h1>${htmlEsc(override?.heading || copy.heading(locationName))}</h1>` +
    `<p>${htmlEsc(local?.lead || copy.lead(locationName))}</p>` +
    // Same price-list line as the client page, under the lead.
    `<p>${htmlEsc(LOCATIONS_JSON[locale].pricesLead)} ` +
    `<a href="${htmlEsc(`${SITE_URL}${localizePath("/arac-kiralama-fiyatlari", locale)}`)}">${htmlEsc(LOCATIONS_JSON[locale].pricesLink)}</a></p>` +
    `<h2>${htmlEsc(copy.whyTitle(locationName))}</h2>${list(local?.why || copy.why(locationName))}` +
    `<h2>${htmlEsc(copy.howTitle(locationName))}</h2>${steps(local?.how || copy.how(locationName))}` +
    renderLocationFleet(local, fleet, locale) +
    (local
      ? `<h2>${htmlEsc(local.title)}</h2>${local.paragraphs.map((p) => `<p>${htmlEsc(p)}</p>`).join("")}`
      : "") +
    (local?.faq
      ? `<h2>${htmlEsc(local.faqTitle)}</h2>` +
        local.faq.map((item) => `<h3>${htmlEsc(item.q)}</h3><p>${htmlEsc(item.a)}</p>`).join("")
      : "") +
    (local?.related?.length
      ? `<h2>${htmlEsc(local.relatedTitle)}</h2><ul>` +
        local.related.map((item) => htmlLink(`${SITE_URL}${localizePath(item.path, locale)}`, item.label)).join("") +
        "</ul>"
      : "") +
    `<ul>${htmlLink(`${SITE_URL}${localizePath("/vehicles", locale)}`, locale === "en" ? "Browse available vehicles" : "Müsait araçları inceleyin")}` +
    `${htmlLink(`${SITE_URL}${localizePath("/contact", locale)}`, locale === "en" ? "Contact Rentwin" : "Rentwin ile iletişime geçin")}</ul>` +
    "</main>"
  );
};

/* ------------------------------------------ /blog/:slug crawler body  */
// Mirrors src/pages/common/blog/details/page.jsx. Unlike the vehicle/
// location bodies above, there's no copy to hand-duplicate here — post.content
// is already the real, trusted, admin-authored HTML the frontend drops in
// via dangerouslySetInnerHTML (see blog.controller.js's buildData comment),
// so it goes straight through unescaped, same trust level.
const BLOG_COPY = {
  tr: { publishedOn: (date) => `${date} tarihinde yayınlandı`, otherPosts: "Diğer yazılar" },
  en: { publishedOn: (date) => `Published on ${date}`, otherPosts: "More posts" },
};

const renderBlogPostBody = ({ post }, locale = "tr") => {
  const copy = BLOG_COPY[locale];
  const dateLocale = locale === "en" ? "en-GB" : "tr-TR";
  const dateStr = new Date(post.publishedAt).toLocaleDateString(dateLocale);
  return (
    `<main><h1>${htmlEsc(post.title)}</h1>` +
    `<p>${htmlEsc(copy.publishedOn(dateStr))}</p>` +
    (post.content || "") +
    // Turkish-only posts: links go to the TR URL on both routes, as on the list.
    (post.otherPosts?.length
      ? `<h2>${htmlEsc(copy.otherPosts)}</h2><ul>` +
        post.otherPosts.map((p) => htmlLink(`${SITE_URL}/blog/${p.slug}`, p.title)).join("") +
        "</ul>"
      : "") +
    "</main>"
  );
};

/* -------------------------- /vehicles, /lokasyonlar, /blog list bodies  */
// Mirrors each page's own intro copy + (for /vehicles) its "about" section,
// plus the same links already summarized in that route's ItemList JSON-LD —
// a crawler that never runs the client fetch still gets a real path to
// every item.

// `text`: the card's own description, when the visible card has one.
const htmlLink = (url, label, text) =>
  `<li><a href="${htmlEsc(url)}">${htmlEsc(label)}</a>${text ? `<p>${htmlEsc(text)}</p>` : ""}</li>`;

const VEHICLES_LIST_COPY = {
  tr: {
    heading: "Araçlarımız",
    intro: "Aliağa'da günlük ve aylık araç kiralama; İzmir Adnan Menderes Havalimanı'nda teslim ve karşılama talebi. Bakımlı filo ve şeffaf kiralama koşulları.",
    aboutTitle: "Rentwin ile Araç Kiralama",
    aboutParagraphs: [
      "Rentwin filosunda binek araçlar, panelvanlar ve çift kabin kamyonet bulunur. Marka, vites ve yakıt tipine göre filtreleyerek günlük veya aylık kiralama için uygun aracı seçebilirsiniz.",
      "Araç teslim noktası Aliağa ofisimiz veya talep üzerine İzmir Adnan Menderes Havalimanı olabilir. Havalimanı teslimi ve karşılama isteğinizi rezervasyon sırasında belirtin; farklı noktada iade seçeneklerini ekibimizle netleştirin.",
      "Kurumsal ve uzun dönem filo ihtiyacınız için bizimle iletişime geçebilirsiniz. Kiralama koşulları, kilometre ve yakıt politikası sözleşmede açıklanır; rezervasyon öncesinde araç detaylarını ve uygunluk durumunu kontrol edin.",
    ],
  },
  en: {
    heading: "Our Vehicles",
    intro: "Daily and monthly car rental in Aliağa, with airport delivery and meet-and-greet available on request at İzmir Adnan Menderes Airport.",
    aboutTitle: "Renting a Car with Rentwin",
    aboutParagraphs: [
      "Rentwin's fleet includes cars, panel vans and a double-cab pickup. Filter by make, transmission, and fuel type to choose a vehicle for a daily or monthly rental.",
      "Pick-up can be arranged at our Aliağa office or, on request, at İzmir Adnan Menderes Airport. Mention airport delivery and meet-and-greet when booking; confirm any different return location with our team.",
      "Contact us about corporate and long-term fleet needs. Rental terms, mileage, and fuel policies are explained in the contract; check vehicle details and availability before booking.",
    ],
  },
};

const VEHICLES_SEE_ALSO = Object.fromEntries(
  ["tr", "en"].map((locale) => {
    const nav = require(`../../../src/i18n/locales/${locale}/common.json`).nav;
    const lead = require(`../../../src/i18n/locales/${locale}/vehicles.json`).seoBody.seeAlso;
    return [
      locale,
      { lead, commercial: nav.commercialRental, longTerm: nav.longTermRental, corporate: nav.corporateRental, prices: nav.priceList },
    ];
  })
);

// vehicles: [{ id, brand, model }]
const renderVehiclesListBody = (vehicles = [], locale = "tr") => {
  const copy = VEHICLES_LIST_COPY[locale];
  const links = vehicles
    .map((v) => htmlLink(`${SITE_URL}${localizePath(`/vehicles/${v.id}`, locale)}`, `${(v.brand || "").trim()} ${(v.model || "").trim()}`.trim()))
    .join("");
  return (
    `<main><h1>${htmlEsc(copy.heading)}</h1><p>${htmlEsc(copy.intro)}</p>` +
    (links ? `<ul>${links}</ul>` : "") +
    `<h2>${htmlEsc(copy.aboutTitle)}</h2>` +
    copy.aboutParagraphs.map((p) => `<p>${htmlEsc(p)}</p>`).join("") +
    // Same "see also" line as src/pages/common/vehicles/page.jsx.
    `<p>${htmlEsc(VEHICLES_SEE_ALSO[locale].lead)} ` +
    `<a href="${htmlEsc(SITE_URL + localizePath("/ticari-arac-kiralama", locale))}">${htmlEsc(VEHICLES_SEE_ALSO[locale].commercial)}</a> · ` +
    `<a href="${htmlEsc(SITE_URL + localizePath("/uzun-donem-arac-kiralama", locale))}">${htmlEsc(VEHICLES_SEE_ALSO[locale].longTerm)}</a> · ` +
    `<a href="${htmlEsc(SITE_URL + localizePath("/kurumsal-arac-kiralama", locale))}">${htmlEsc(VEHICLES_SEE_ALSO[locale].corporate)}</a> · ` +
    `<a href="${htmlEsc(SITE_URL + localizePath("/arac-kiralama-fiyatlari", locale))}">${htmlEsc(VEHICLES_SEE_ALSO[locale].prices)}</a></p>` +
    "</main>"
  );
};

const LOCATIONS_LIST_COPY = {
  tr: {
    heading: "Lokasyonlarımız",
    intro: "Rentwin olarak aşağıdaki lokasyonlarda araç kiralama hizmeti veriyoruz. Bölgenizi seçin, o noktadan teslim alabileceğiniz araçları ve şartları görün.",
  },
  en: {
    heading: "Our Locations",
    intro: "Rentwin offers car rental at the locations below. Choose your area to see the vehicles you can pick up there and the terms that apply.",
  },
};

// locations: [{ name }]
const renderLocationsListBody = (locations = [], locale = "tr") => {
  const links = locations
    .map((l) => {
      const slug = slugify(l.name);
      return htmlLink(`${SITE_URL}${localizePath(`/lokasyonlar/${slug}`, locale)}`, l.name, LOCATION_LOCAL_COPY[locale][slug]?.lead);
    })
    .join("");
  const copy = LOCATIONS_LIST_COPY[locale];
  return `<main><h1>${htmlEsc(copy.heading)}</h1><p>${htmlEsc(copy.intro)}</p>${links ? `<ul>${links}</ul>` : ""}</main>`;
};

const BLOG_LIST_COPY = {
  tr: {
    heading: "Blog",
    intro: "Araç kiralama rehberleri, seyahat önerileri ve Rentwin'den güncel bilgiler. Aliağa ve İzmir'de araç kiralarken bilmeniz gerekenler.",
  },
  en: {
    heading: "Blog",
    intro: "Car rental guides, travel tips and the latest news from Rentwin. What to know when renting a car in Aliağa and İzmir.",
  },
};

// posts: [{ slug, title, excerpt }]
// Posts are Turkish-only, so every link (on /blog and /en/blog alike) points
// at the TR canonical URL — see buildHead's blog post branch.
const renderBlogListBody = (posts = [], locale = "tr") => {
  const links = posts.map((p) => htmlLink(`${SITE_URL}/blog/${p.slug}`, p.title, p.excerpt)).join("");
  const copy = BLOG_LIST_COPY[locale];
  return `<main><h1>${htmlEsc(copy.heading)}</h1><p>${htmlEsc(copy.intro)}</p>${links ? `<ul>${links}</ul>` : ""}</main>`;
};

/* ---------------------------------------------- /sss crawler body  */
// Reuses FAQ_ITEMS below rather than a separate copy — it's already the
// exact Q&A content this page shows (and what faqLd() turns into FAQPage
// JSON-LD), so there's nothing to duplicate a second time.
const FAQ_INTRO = {
  tr: "Araç kiralama sürecine dair en çok sorulan soruların yanıtlarını burada topladık. Aradığınızı bulamazsanız İletişim sayfasından bize ulaşabilirsiniz.",
  en: "We've gathered the answers to the questions we hear most about renting a car. If you can't find what you're looking for, reach us from the Contact page.",
};
const renderFaqBody = (locale = "tr") =>
  `<main><h1>${htmlEsc(locale === "en" ? "Frequently Asked Questions" : "Sıkça Sorulan Sorular")}</h1>` +
  `<p>${htmlEsc(FAQ_INTRO[locale])}</p>` +
  FAQ_ITEMS[locale].map((item) => `<h2>${htmlEsc(item.q)}</h2><p>${htmlEsc(item.a)}</p>`).join("") +
  "</main>";

/* -------------------------------------------- /about crawler body  */
// Mirrors src/pages/common/about/page.jsx + locales/{tr,en}/about.json `whoWeAre`.
const ABOUT_COPY = {
  tr: {
    heading: "Güvenli, Şeffaf ve Yenilikçi Araç Kiralama Deneyimi",
    desc: [
      "Rentwin, araç kiralama ve filo yönetimi süreçlerini karmaşadan uzaklaştırarak hem bireysel hem de kurumsal müşterilerimize hızlı, güvenilir ve dijital çözümler sunmak amacıyla yola çıktı.",
      "Sektördeki operasyonel tecrübemizi modern yazılım teknolojileriyle birleştirerek; rezervasyondan araç teslimine, faturalandırmadan teknik desteğe kadar tüm süreçleri zahmetsiz hale getiriyoruz. Geniş araç filomuz, bakımlı araç garantimiz ve müşteri odaklı hizmet anlayışımızla yolculuğunuzun her anında yanınızdayız.",
    ],
    mission: { title: "Misyonumuz", text: "Araç kiralamayı şeffaf, hızlı ve öngörülebilir bir deneyime dönüştürmek; her müşterimize bakımlı araç ve zamanında hizmet güvencesi vermek." },
    vision: { title: "Vizyonumuz", text: "Türkiye'nin dijital altyapısı en güçlü, müşteri memnuniyeti en yüksek araç kiralama ve filo yönetimi markası olmak." },
  },
  en: {
    heading: "A Safe, Transparent and Modern Car Rental Experience",
    desc: [
      "Rentwin set out to take the friction out of car rental and fleet management, giving both individual and corporate customers fast, reliable and fully digital solutions.",
      "By pairing hands-on operational experience with modern software, we make every step effortless — from reservation to hand-over, from invoicing to technical support. With a wide fleet, a well-maintained-vehicle guarantee and a customer-first approach, we are with you at every point of the journey.",
    ],
    mission: { title: "Our Mission", text: "To turn car rental into a transparent, fast and predictable experience, and to give every customer a well-maintained vehicle and on-time service." },
    vision: { title: "Our Vision", text: "To be the car rental and fleet-management brand with the strongest digital backbone and the highest customer satisfaction in Türkiye." },
  },
};
const renderAboutBody = (locale = "tr") => {
  const c = ABOUT_COPY[locale];
  return (
    `<main><h1>${htmlEsc(c.heading)}</h1>` +
    c.desc.map((p) => `<p>${htmlEsc(p)}</p>`).join("") +
    `<h2>${htmlEsc(c.mission.title)}</h2><p>${htmlEsc(c.mission.text)}</p>` +
    `<h2>${htmlEsc(c.vision.title)}</h2><p>${htmlEsc(c.vision.text)}</p>` +
    "</main>"
  );
};

// home.json `localGuide.links[].route` → path. Mirrors LINK_TARGETS in
// src/components/common/local-guide/local-guide.jsx.
const HOME_LINK_PATHS = {
  aliagaOffice: "/lokasyonlar/aliaga",
  airport: "/lokasyonlar/izmir-havalimani",
  priceList: "/arac-kiralama-fiyatlari",
  longTermRental: "/uzun-donem-arac-kiralama",
  commercialRental: "/ticari-arac-kiralama",
  corporateRental: "/kurumsal-arac-kiralama",
  noDepositRental: "/depozitosuz-arac-kiralama",
};

// Mirrors src/pages/common/home/page.jsx. The bare Turkish "/" already ships
// the hero (with the page's only H1) as index.html's static snapshot, so the
// prerender appends just the sections below it there (includeHero: false);
// "/en" has no snapshot in its language and gets the whole body.
const renderHomeBody = (locale = "tr", { includeHero = true } = {}) => {
  const c = HOME_COPY[locale];
  const guide = c.localGuide;
  const hero = includeHero
    ? `<h1>${htmlEsc(c.hero.title)}</h1>` +
      `<p>${htmlEsc(c.hero.lead)}</p>` +
      `<ul>${c.hero.trust.map((item) => `<li>${htmlEsc(item)}</li>`).join("")}</ul>`
    : "";
  const sections =
    `<h2>${htmlEsc(c.sections.popularCars.title1)} ${htmlEsc(c.sections.popularCars.title2)}</h2>` +
    `<p>${htmlEsc(c.sections.popularCars.desc)}</p>` +
    `<h2>${htmlEsc(c.sections.bestOffers.title1)} ${htmlEsc(c.sections.bestOffers.title2)}</h2>` +
    c.offers.map((offer) => `<h3>${htmlEsc(offer.title)}</h3><p>${htmlEsc(offer.desc)}</p>`).join("") +
    `<h2>${htmlEsc(c.whatWeDo.title)}</h2><p>${htmlEsc(c.whatWeDo.desc)}</p>` +
    `<ul>${c.whatWeDo.services.map((service) => `<li>${htmlEsc(service.title)}</li>`).join("")}</ul>` +
    `<h2>${htmlEsc(guide.title)}</h2>` +
    guide.paragraphs.map((p) => `<p>${htmlEsc(p)}</p>`).join("") +
    `<h3>${htmlEsc(guide.linksTitle)}</h3><ul>` +
    guide.links
      .filter((link) => HOME_LINK_PATHS[link.route])
      .map((link) => htmlLink(`${SITE_URL}${localizePath(HOME_LINK_PATHS[link.route], locale)}`, link.label))
      .join("") +
    "</ul>" +
    `<h2>${htmlEsc(guide.faqTitle)}</h2>` +
    guide.faq.map(({ q, a }) => `<h3>${htmlEsc(q)}</h3><p>${htmlEsc(a)}</p>`).join("") +
    `<p><a href="${htmlEsc(localizePath("/vehicles", locale))}">${htmlEsc(c.hero.browseCta)}</a></p>`;
  return includeHero ? `<main>${hero}${sections}</main>` : `<section>${sections}</section>`;
};

const renderPrivacyPolicyBody = (locale = "tr") => {
  const copy = PRIVACY_POLICY_COPY[locale];
  const sections = copy.sections
    .map(
      (section) =>
        `<section><h2>${htmlEsc(section.heading)}</h2>` +
        (section.paragraphs || []).map((paragraph) => `<p>${htmlEsc(paragraph)}</p>`).join("") +
        (section.list
          ? `<ul>${section.list.map((item) => `<li>${htmlEsc(item)}</li>`).join("")}</ul>`
          : "") +
        "</section>"
    )
    .join("");
  return (
    `<main><h1>${htmlEsc(copy.title)}</h1>` +
    `<p>${htmlEsc(copy.intro)}</p><p>${htmlEsc(copy.updated)}</p>` +
    sections +
    "</main>"
  );
};

/* ------------------------------------------ /contact crawler body  */
// Mirrors src/pages/common/contact/page.jsx + locales/{tr,en}/contact.json —
// the form itself isn't content, only the intro + the real NAP details
// (already real values, same as business.* above) are worth rendering here.
const CONTACT_COPY = {
  tr: { desc: "Rentwin'de, size yardımcı olmak için her zaman hazırız. Müşteri hizmetleri ekibimiz sorularınız, rezervasyonlarınız ve geri bildirimleriniz için 7/24 hizmetinizdedir. Aşağıdaki kanallardan bize ulaşabilir veya formu doldurarak talebinizi iletebilirsiniz.", phone: "Telefon", email: "E-posta", address: "Adres" },
  en: { desc: "At Rentwin, we're always ready to assist you. Our customer service team is available 24/7 for your questions, bookings and feedback. Reach us through any of the channels below, or send your request using the form.", phone: "Phone", email: "Email", address: "Address" },
};
const renderContactBody = (locale = "tr") => {
  const c = CONTACT_COPY[locale];
  const addr = `${business.streetAddress}, ${business.addressLocality} / ${business.addressRegion}`;
  return (
    `<main><h1>${htmlEsc(locale === "en" ? "Contact Us" : "İletişim")}</h1><p>${htmlEsc(c.desc)}</p>` +
    "<ul>" +
    `<li>${htmlEsc(c.phone)}: ${htmlEsc(business.phoneE164)} · ${htmlEsc(business.phone2E164)}</li>` +
    `<li>${htmlEsc(c.email)}: ${htmlEsc(business.email)}</li>` +
    `<li>${htmlEsc(c.address)}: ${htmlEsc(addr)}</li>` +
    "</ul></main>"
  );
};

/* ------------------------------------------ /yorumlar crawler body  */
// Mirrors src/pages/common/reviews/page.jsx + locales/{tr,en}/reviews.json
// (pageTitle/intro/summary/empty — form isn't content, not duplicated here).
// reviewSummary/reviews come from the same loadReviewSeoData() query the
// JSON-LD below it uses, so the two never drift.
const REVIEWS_COPY = {
  tr: {
    pageTitle: "Müşteri Yorumları",
    intro: "Rentwin müşterilerinin gerçek yorumları ve puanları. Siz de deneyiminizi paylaşabilirsiniz.",
    summary: (count, average) => `${count} yorum, ortalama ${average} yıldız`,
    empty: "Henüz yayınlanmış bir yorum bulunmuyor.",
  },
  en: {
    pageTitle: "Customer Reviews",
    intro: "Real reviews and ratings from Rentwin customers. You can share your own experience too.",
    summary: (count, average) => `${count} reviews, ${average} average rating`,
    empty: "No reviews have been published yet.",
  },
};
const renderReviewsBody = (reviewSummary, reviews = [], locale = "tr") => {
  const c = REVIEWS_COPY[locale];
  const dateLocale = locale === "en" ? "en-GB" : "tr-TR";
  const items = reviews
    .map((r) => {
      const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
      const dateStr = new Date(r.createdAt).toLocaleDateString(dateLocale);
      return (
        `<li><strong>${htmlEsc(stars)}</strong> — ${htmlEsc(dateStr)}` +
        `<p>${htmlEsc(r.body)}</p>` +
        `<span>${htmlEsc(r.name)}</span></li>`
      );
    })
    .join("");
  return (
    `<main><h1>${htmlEsc(c.pageTitle)}</h1>` +
    `<p>${htmlEsc(c.intro)}</p>` +
    (reviewSummary ? `<p>${htmlEsc(c.summary(reviewSummary.count, reviewSummary.average))}</p>` : "") +
    (items ? `<ul>${items}</ul>` : `<p>${htmlEsc(c.empty)}</p>`) +
    "</main>"
  );
};

/* ------------------------------------------- service landing pages  */
// /ticari-arac-kiralama, /uzun-donem-arac-kiralama and /kurumsal-arac-kiralama
// (+ /en twins). Which
// fleet models each page lists — KEEP IN SYNC with
// src/pages/common/landing/page.jsx VARIANTS.
// Each page lists one entry per model (groupFleetByModel), cheapest first.
const COMMERCIAL_BODY_TYPES = ["PANELVAN_MINIBUS", "KAMYONET"];
const priceOrLast = (value) => (Number(value) > 0 ? Number(value) : Infinity);
const byPrice = (field) => (a, b) =>
  priceOrLast(a[field]) - priceOrLast(b[field]) ||
  `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`, "tr");
const isCrewCab = (m) => modelKey(m.brand, m.model).includes("CIFT KABIN");
// The Isuzu NPR is filed as a van in the fleet, but it is an open truck.
const isPanelVan = (m) =>
  m.bodyTypes.includes("PANELVAN_MINIBUS") && !isCrewCab(m) && !modelKey(m.brand, m.model).includes("NPR");
const LANDING_PAGES = {
  "/ticari-arac-kiralama": {
    key: "commercial",
    monthly: false,
    relatedPath: "/uzun-donem-arac-kiralama",
    select: (models) =>
      models.filter((m) => m.bodyTypes.some((t) => COMMERCIAL_BODY_TYPES.includes(t))).sort(byPrice("dailyPrice")),
  },
  // The double-cab trucks first, then the panel vans for loads that need a
  // closed cargo area; the "from" price is the truck's (priceOf).
  "/cift-kabin-kamyonet-kiralama": {
    key: "crewCab",
    monthly: false,
    relatedPath: "/ticari-arac-kiralama",
    areaServed: ["Aliağa", "İzmir", "Manisa"],
    priceOf: isCrewCab,
    select: (models) => {
      const priced = models.filter((m) => Number(m.dailyPrice) > 0).sort(byPrice("dailyPrice"));
      return [...priced.filter(isCrewCab), ...priced.filter(isPanelVan)];
    },
  },
  "/uzun-donem-arac-kiralama": {
    key: "longTerm",
    monthly: true,
    relatedPath: "/kurumsal-arac-kiralama",
    areaServed: ["Aliağa", "İzmir", "Manisa", "Bursa"],
    select: (models) => models.filter((m) => Number(m.monthlyPrice) > 0).sort(byPrice("monthlyPrice")),
  },
  "/kurumsal-arac-kiralama": {
    key: "corporate",
    monthly: true,
    relatedPath: "/uzun-donem-arac-kiralama",
    areaServed: ["Aliağa", "İzmir", "Manisa"],
    select: (models) => models.filter((m) => Number(m.monthlyPrice) > 0).sort(byPrice("monthlyPrice")),
  },
  "/depozitosuz-arac-kiralama": {
    key: "noDeposit",
    monthly: false,
    relatedPath: "/arac-kiralama-fiyatlari",
    areaServed: ["Aliağa", "İzmir"],
    select: (models) => models.filter((m) => Number(m.dailyPrice) > 0).sort(byPrice("dailyPrice")),
  },
  // The price list: the whole fleet as a table, one row per model with the
  // price range across its units (summarizeFleetPrices).
  "/arac-kiralama-fiyatlari": {
    key: "prices",
    monthly: false,
    table: true,
    relatedPath: "/uzun-donem-arac-kiralama",
    select: (models) => models.sort(byPrice("dailyPrice")),
  },
};

// "2.500" or "2.500 – 3.000" for a { min, max } range.
const formatTryRange = (range) =>
  range.min === range.max
    ? Number(range.min).toLocaleString("tr-TR")
    : `${Number(range.min).toLocaleString("tr-TR")} – ${Number(range.max).toLocaleString("tr-TR")}`;

// rows: summarizeFleetPrices(fleet). Same columns as the client table.
const renderPriceTable = (rows, locale) => {
  const shared = LANDING_COPY[locale].shared;
  const cell = (range) => (range ? `${htmlEsc(formatTryRange(range))} ${htmlEsc(shared.tableUnit)}` : htmlEsc(shared.tableNoPrice));
  const labels = (values, map) => values.map((value) => map[locale][value] || value).join(", ");
  const body = rows
    .map(
      (row) =>
        `<tr><th scope="row"><a href="${htmlEsc(`${SITE_URL}${localizePath(`/vehicles/${row.id}`, locale)}`)}">${htmlEsc(row.name)}</a></th>` +
        `<td>${htmlEsc(labels(row.transmissions, TRANSMISSION_LABELS))} · ${htmlEsc(labels(row.fuelTypes, FUEL_LABELS))}</td>` +
        `<td>${cell(row.daily)}</td><td>${cell(row.monthly)}</td></tr>`
    )
    .join("");
  return (
    `<table><thead><tr><th>${htmlEsc(shared.tableVehicle)}</th><th>${htmlEsc(shared.tableSpecs)}</th>` +
    `<th>${htmlEsc(shared.tableDaily)}</th><th>${htmlEsc(shared.tableMonthly)}</th></tr></thead><tbody>${body}</tbody></table>`
  );
};

const formatTry = (value) => Number(value).toLocaleString("tr-TR");
// "+905073503135" → "0507 350 31 35" (the site's own display format).
const displayPhone = (e164) => {
  const n = `0${String(e164).replace(/^\+90/, "")}`;
  return `${n.slice(0, 4)} ${n.slice(4, 7)} ${n.slice(7, 9)} ${n.slice(9)}`;
};
const landingPrice = (page, v) => Number(page.monthly ? v.monthlyPrice : v.dailyPrice);
const landingVehicleName = (v) => `${(v.brand || "").trim()} ${(v.model || "").trim()}`.replace(/\s+/g, " ").trim();

// vehicles: the page's models [{ id, brand, model, dailyPrice, monthlyPrice }]
// priceRows: summarizeFleetPrices(fleet) — only for a `table` page
const renderLandingBody = ({ page, canonicalPath, vehicles, priceRows = [] }, locale = "tr") => {
  const copy = LANDING_COPY[locale][page.key];
  const shared = LANDING_COPY[locale].shared;
  const card = CARD_COPY[locale];
  const prices = page.table
    ? priceRows.map((row) => row.daily?.min).filter(Boolean)
    : vehicles.filter(page.priceOf || Boolean).map((v) => landingPrice(page, v)).filter((p) => p > 0);
  const from = prices.length
    ? shared[page.monthly ? "fromMonthly" : "fromDaily"].replace("{{price}}", formatTry(Math.min(...prices)))
    : null;
  const unit = page.monthly ? card.plusVatPerMonth : card.plusVatPerDay;
  const vehicleItems = vehicles
    .map((v) => {
      const price = landingPrice(page, v);
      const url = `${SITE_URL}${localizePath(`/vehicles/${v.id}`, locale)}`;
      return (
        `<li><a href="${htmlEsc(url)}">${htmlEsc(landingVehicleName(v))}</a>` +
        (price > 0 ? ` — ${htmlEsc(formatTry(price))} TL ${htmlEsc(unit)}` : "") +
        "</li>"
      );
    })
    .join("");
  const link = (path, label) => `<a href="${htmlEsc(SITE_URL + localizePath(path, locale))}">${htmlEsc(label)}</a>`;
  return (
    `<main><h1>${htmlEsc(copy.heading)}</h1><p>${htmlEsc(copy.lead)}</p>` +
    (from ? `<p>${htmlEsc(from)}</p>` : "") +
    `<section><h2>${htmlEsc(copy.fleetTitle)}</h2><p>${htmlEsc(copy.fleetIntro)}</p>` +
    (page.table
      ? priceRows.length
        ? renderPriceTable(priceRows, locale)
        : `<p>${htmlEsc(shared.fleetEmpty)}</p>`
      : vehicleItems
        ? `<ul>${vehicleItems}</ul>`
        : `<p>${htmlEsc(shared.fleetEmpty)}</p>`) +
    "</section>" +
    `<section><h2>${htmlEsc(copy.typesTitle)}</h2>` +
    copy.types
      .map(
        (t) =>
          `<h3>${htmlEsc(t.title)}</h3><p>${htmlEsc(t.text)}</p>` + (t.path ? `<p>${link(t.path, t.linkLabel)}</p>` : "")
      )
      .join("") +
    "</section>" +
    (copy.regions && copy.regions.length
      ? `<section><h2>${htmlEsc(copy.regionsTitle)}</h2>` +
        copy.regions
          .map(
            (r) =>
              `<h3>${htmlEsc(r.title)}</h3><p>${htmlEsc(r.text)}</p>` +
              (r.path ? `<p><a href="${htmlEsc(`${SITE_URL}${localizePath(r.path, locale)}`)}">${htmlEsc(r.linkLabel)}</a></p>` : "")
          )
          .join("") +
        "</section>"
      : "") +
    `<section><h2>${htmlEsc(copy.whyTitle)}</h2><ul>${copy.why.map((w) => `<li>${htmlEsc(w)}</li>`).join("")}</ul></section>` +
    `<section><h2>${htmlEsc(copy.howTitle)}</h2><ol>${copy.how.map((h) => `<li>${htmlEsc(h)}</li>`).join("")}</ol></section>` +
    `<section><h2>${htmlEsc(copy.faqTitle)}</h2>` +
    copy.faq.map((item) => `<h3>${htmlEsc(item.q)}</h3><p>${htmlEsc(item.a)}</p>`).join("") +
    `<p>${htmlEsc(shared.faqMore)} ${link("/sss", shared.faqMoreLink)}${htmlEsc(shared.faqMoreSuffix)}</p></section>` +
    `<section><h2>${htmlEsc(copy.ctaTitle)}</h2><p>${htmlEsc(copy.ctaText)}</p>` +
    `<p><a href="tel:${htmlEsc(business.phoneE164)}">${htmlEsc(shared.call.replace("{{phone}}", displayPhone(business.phoneE164)))}</a>` +
      ` · <a href="tel:${htmlEsc(business.phone2E164)}">${htmlEsc(displayPhone(business.phone2E164))}</a>` +
    ` · ${link("/contact", shared.contactForm)}</p></section>` +
    `<p>${htmlEsc(copy.relatedLead)} ${link(page.relatedPath, copy.relatedLabel)}</p>` +
    // Names the homepage as the "Aliağa araç kiralama" page (KEEP IN SYNC with
    // src/pages/common/landing/page.jsx).
    `<p>${htmlEsc(shared.homeLead)} ${link("/", shared.homeLink)}</p>` +
    "</main>"
  );
};

const buildLandingHead = ({ head, page, canonicalPath, fleet, locale }) => {
  const copy = LANDING_COPY[locale][page.key];
  const vehicles = page.select(groupFleetByModel(fleet || []));
  const priceRows = page.table ? summarizeFleetPrices(fleet || []) : [];
  const listed = page.table ? priceRows : vehicles;
  const jsonLd = [
    breadcrumbLd([{ name: NAV[locale].home, path: "/" }, { name: copy.pageTitle }], locale),
    serviceLd({
      name: copy.heading,
      serviceType: copy.serviceType,
      description: copy.seoDescription,
      path: canonicalPath,
      locale,
      areaServed: page.areaServed,
    }),
    faqLd(copy.faq),
  ];
  if (listed.length) {
    jsonLd.push(
      itemListLd({
        name: copy.fleetTitle,
        itemListElement: listed.map((v, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: v.name || landingVehicleName(v),
          url: `${SITE_URL}${localizePath(`/vehicles/${v.id}`, locale)}`,
        })),
      })
    );
  }
  return {
    ...head,
    title: copy.seoTitle,
    description: copy.seoDescription,
    jsonLd,
    bodyHtml: renderLandingBody({ page, canonicalPath, vehicles, priceRows }, locale),
  };
};

// path → { title, description, jsonLd(locale) } per locale. Keyed by the
// canonical (unprefixed/TR-shaped) path in both maps.
const STATIC_META = {
  tr: {
    "/": {
      title: "Aliağa Araç Kiralama | Depozitosuz Rent a Car – Rentwin",
      description:
        "Aliağa rent a car: Egea, Clio, Octavia, Fiorino ve çift kabin Transit. Depozito yok, günlük ve aylık fiyatlar açık. İzmir Havalimanı teslimi, online rezervasyon",
      jsonLd: (locale) => [webSiteLd(locale)],
    },
    "/vehicles": {
      title: "Kiralık Araçlar: Binek, Panelvan ve Kamyonet | Rentwin",
      description:
        "Rentwin'in kiralık araçları: Egea, Clio ve Octavia gibi binek araçlar, Fiorino, Doblo ve Ducato panelvanlar, çift kabin kamyonet. Online rezervasyon yapın.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Araçlarımız" }], locale)],
    },
    "/lokasyonlar": {
      title: "Araç Kiralama Lokasyonları | Rentwin",
      description:
        "Rentwin'in araç kiralama hizmeti verdiği tüm lokasyonlar. Bulunduğunuz bölgeyi seçin, uygun fiyatlı ve bakımlı kiralık araçları keşfedin.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Lokasyonlarımız" }], locale)],
    },
    "/kampanyalar": {
      title: "Kampanyalar ve Fırsatlar | Rentwin Araç Kiralama",
      description:
        "Rentwin'in güncel araç kiralama kampanyaları ve indirim fırsatları. Hafta sonu, uzun dönem ve sezon fırsatlarını kaçırmayın, avantajlı fiyatlarla kiralayın.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Kampanyalar" }], locale)],
    },
    "/blog": {
      title: "Blog | Rentwin Araç Kiralama",
      description:
        "Araç kiralama rehberleri, seyahat önerileri ve Rentwin'den güncel bilgiler. Aliağa ve İzmir'de araç kiralarken bilmeniz gerekenler.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Blog" }], locale)],
    },
    "/yorumlar": {
      title: "Müşteri Yorumları | Rentwin Araç Kiralama",
      description:
        "Rentwin müşterilerinin gerçek yorumları ve puanları. Deneyiminizi paylaşın, diğer müşterilerin yorumlarını inceleyin.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Yorumlar" }], locale)],
    },
    "/about": {
      title: "Hakkımızda | Rentwin Araç Kiralama",
      description:
        "Rentwin'i tanıyın: bireysel ve kurumsal müşterilere hızlı, şeffaf ve dijital araç kiralama ile filo yönetimi çözümleri sunuyoruz.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Hakkımızda" }], locale)],
    },
    "/contact": {
      title: "İletişim | Rentwin Araç Kiralama",
      description:
        "Rentwin müşteri hizmetleri ekibine ulaşın. Rezervasyon, sorularınız ve geri bildirimleriniz için bize her zaman yazabilirsiniz.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "İletişim" }], locale)],
    },
    "/sss": {
      title: "Sıkça Sorulan Sorular | Rentwin Araç Kiralama",
      description:
        "Rentwin araç kiralama hakkında merak edilenler: kiralama yaşı, gerekli belgeler, depozito, kilometre limiti, yakıt politikası, HGS geçişleri ve daha fazlası.",
      jsonLd: (locale) => [
        breadcrumbLd([{ name: NAV.tr.home, path: "/" }, { name: "Sıkça Sorulan Sorular" }], locale),
        faqLd(FAQ_ITEMS.tr),
      ],
    },
    "/privacy-policy": {
      title: "Gizlilik ve Kişisel Verilerin Korunması Politikası",
      description:
        "Rentwin markası altında sunulan araç kiralama ve rezervasyon hizmetlerinde kişisel verilerinizin KVKK kapsamında nasıl işlendiğine dair aydınlatma metni.",
      jsonLd: () => [],
    },
  },
  en: {
    "/blog": {
      title: "Blog | Rentwin Car Rental",
      description:
        "Car rental guides, travel tips and the latest news from Rentwin. What to know when renting a car in Aliağa and İzmir.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Blog" }], locale)],
    },
    "/yorumlar": {
      title: "Customer Reviews | Rentwin Car Rental",
      description:
        "Real reviews and ratings from Rentwin customers. Share your experience and read what others are saying.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Reviews" }], locale)],
    },
    "/": {
      title: "Aliağa Car Rental | Rent a Car, No Deposit – Rentwin",
      description:
        "Daily and monthly car rental in Aliağa: cars, panel vans and pickups. Office open 24/7, no deposit, İzmir Airport delivery. See prices and book online.",
      jsonLd: (locale) => [webSiteLd(locale)],
    },
    "/vehicles": {
      title: "Rental Fleet: Cars, Panel Vans and Pickups | Rentwin",
      description:
        "Rentwin's rental vehicles: cars such as the Egea, Clio and Octavia, Fiorino, Doblo and Ducato panel vans, and a double-cab pickup. Book online.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Our Vehicles" }], locale)],
    },
    "/lokasyonlar": {
      title: "Car Rental Locations | Rentwin",
      description:
        "Every location Rentwin serves. Pick your area and discover well-kept rental cars at fair prices.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Our Locations" }], locale)],
    },
    "/kampanyalar": {
      title: "Campaigns & Deals | Rentwin Car Rental",
      description:
        "Rentwin's latest car rental campaigns and discount deals. Don't miss weekend, long-term and seasonal offers — rent at advantageous prices.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Campaigns" }], locale)],
    },
    "/about": {
      title: "About Us | Rentwin Car Rental",
      description:
        "Get to know Rentwin: fast, transparent and fully digital car rental and fleet-management solutions for individuals and businesses.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "About Us" }], locale)],
    },
    "/contact": {
      title: "Contact Us | Rentwin Car Rental",
      description:
        "Reach the Rentwin customer service team for bookings, questions, and feedback. We're always happy to help.",
      jsonLd: (locale) => [breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Contact Us" }], locale)],
    },
    "/sss": {
      title: "Frequently Asked Questions | Rentwin Car Rental",
      description:
        "Everything you need to know about renting with Rentwin: minimum age, required documents, deposit, mileage limit, fuel policy, toll charges and more.",
      jsonLd: (locale) => [
        breadcrumbLd([{ name: NAV.en.home, path: "/" }, { name: "Frequently Asked Questions" }], locale),
        faqLd(FAQ_ITEMS.en),
      ],
    },
    "/privacy-policy": {
      title: "Privacy & Personal Data Protection Policy",
      description:
        "How your personal data is processed under Turkey's KVKK law across the car rental and reservation services offered under the Rentwin brand.",
      jsonLd: () => [],
    },
  },
};

const ITEM_LIST_NAMES = {
  vehicles: { tr: "Kiralık Araçlar", en: "Rental Cars" },
  locations: { tr: "Araç Kiralama Lokasyonları", en: "Car Rental Locations" },
  campaigns: { tr: "Kampanyalar", en: "Campaigns" },
  blog: { tr: "Blog Yazıları", en: "Blog Posts" },
};

/* --------------------------------------------------------------- buildHead  */

const base = (path) => {
  const locale = localeFromPath(path);
  return {
    path,
    url: `${SITE_URL}${path}`,
    title: STATIC_META[locale]["/"].title,
    description: STATIC_META[locale]["/"].description,
    canonical: `${SITE_URL}${path}`,
    ogImage: DEFAULT_IMAGE,
    ogImageDefault: true, // the branded 1200x630 card — emit its dimensions
    ogType: "website",
    robots: "index, follow",
    ogLocale: locale === "en" ? "en_US" : "tr_TR",
    ogLocaleAlt: locale === "en" ? "tr_TR" : "en_US",
    htmlLang: locale,
    jsonLd: [],
  };
};

const noindex = (head) => ({ ...head, canonical: null, robots: "noindex, nofollow" });

/**
 * @param {object} args
 * @param {string} args.path      normalized request path, no trailing slash ("/" or "/en" stay as-is) — may carry an "/en" locale prefix
 * @param {object} [args.vehicle] { id, name, brand, model, image, transmission, fuelType, modelYear, color } or null
 * @param {boolean} [args.vehicleMissing]  path was /vehicles/:id but no such vehicle
 * @param {object[]} [args.related]        [{ id, name }] a few other in-service vehicles, for the vehicle detail body
 * @param {string} [args.canonicalVehicleId]  another vehicle's id to canonicalize to instead of self — set when another active unit of the same model is that model's canonical page (see vehicles.shared.loadModelContext)
 * @param {string} [args.locationName]     resolved Location.name for /lokasyonlar/:slug
 * @param {string} [args.slug]             the raw /lokasyonlar/:slug param (keys LOCATION_LOCAL_COPY)
 * @param {boolean} [args.locationMissing] path was /lokasyonlar/:slug but no match
 * @param {object} [args.post]      { title, excerpt, content, image, publishedAt, updatedAt } for /blog/:slug
 * @param {boolean} [args.postMissing]  path was /blog/:slug but no such (published) post
 * @param {object[]} [args.vehicles]        [{ id, brand, model }] for the /vehicles list
 * @param {object[]} [args.locations]       [{ name }] for the /lokasyonlar list
 * @param {object[]} [args.campaigns]       [{ title, description, image, ctaLabel, ctaUrl, startsAt, endsAt }]
 * @param {object[]} [args.posts]           [{ slug, title }] for the /blog list
 * @param {object} [args.reviewSummary]     { count, average } | null — for "/" and "/yorumlar"
 * @param {object[]} [args.reviews]         latest approved reviews (name-masked) — for "/" and "/yorumlar"
 * @param {object[]} [args.fleet]           every active unit [{ id, brand, model, bodyType, dailyPrice, monthlyPrice, createdAt }] — for the LANDING_PAGES and office location pages
 * @returns {{title,description,canonical,ogImage,ogType,ogLocale,ogLocaleAlt,htmlLang,robots,jsonLd:object[],bodyHtml?:string}}
 */
const buildHead = ({
  path,
  vehicle,
  vehicleMissing,
  related,
  canonicalVehicleId,
  locationName,
  slug,
  locationMissing,
  post,
  postMissing,
  vehicles,
  locations,
  campaigns,
  posts,
  reviewSummary,
  reviews,
  fleet,
}) => {
  const locale = localeFromPath(path);
  const canonicalPath = stripLocalePrefix(path);
  const nav = NAV[locale];

  // vehicle detail
  if (/^\/vehicles\/[^/]+$/.test(canonicalPath)) {
    if (vehicleMissing || !vehicle) {
      return noindex({
        ...base(path),
        title: locale === "en" ? "Vehicle Details | Rentwin Car Rental" : "Araç Detayı | Rentwin Araç Kiralama",
      });
    }
    const name = vehicle.name;
    // A sibling vehicle shares this exact templated title/description (same
    // brand/model/year/transmission/fuel) — point canonical at it instead of
    // self so the two don't compete as duplicate content (robots stays
    // index,follow: this is Google's own recommended consolidation signal,
    // not a reason to noindex).
    const canonical = canonicalVehicleId
      ? `${SITE_URL}${localizePath(`/vehicles/${canonicalVehicleId}`, locale)}`
      : `${SITE_URL}${localizePath(canonicalPath, locale)}`;
    // The English vehicle page is the Turkish one under an English template:
    // Search Console filed /en/vehicles/* as "Duplicate, Google chose
    // different canonical" (even across models — Doblo folded into Isuzu) and
    // "Crawled, not indexed". So it stays reachable but out of the index
    // (noindex, follow — its links still count), and no vehicle page carries
    // a TR/EN hreflang pair any more; the sitemap lists the TR page only.
    const english = locale === "en";
    return {
      ...base(path),
      canonical: english ? null : canonical,
      robots: english ? "noindex, follow" : "index, follow",
      noHreflang: true,
      // Model name + Aliağa + "from" price in the title, specs and prices in
      // the description (vehicle-models.vehicleSeoText, mirrored on the page).
      ...vehicleSeoText(vehicle, locale),
      ogImage: vehicle.image || DEFAULT_IMAGE,
      ogImageDefault: !vehicle.image,
      ogType: "product",
      jsonLd: [
        breadcrumbLd(
          [{ name: nav.home, path: "/" }, { name: nav.vehicles, path: "/vehicles" }, { name }],
          locale
        ),
        vehicleLd({ ...vehicle, path: canonicalPath, locale }),
      ],
      bodyHtml: renderVehicleDetailBody({ vehicle, related: related || [] }, locale),
    };
  }

  // location detail
  if (/^\/lokasyonlar\/[^/]+$/.test(canonicalPath)) {
    if (locationMissing || !locationName) {
      return noindex({
        ...base(path),
        title: locale === "en" ? "Car Rental Locations | Rentwin" : "Araç Kiralama Lokasyonları | Rentwin",
      });
    }
    const override = LOCATION_META_OVERRIDES[locale][slug];
    return {
      ...base(path),
      title:
        override?.title ||
        (locale === "en"
          ? `${locationName} Car Rental | Rentwin`
          : `${locationName} Araç Kiralama | Rentwin`),
      description:
        override?.description ||
        (locale === "en"
          ? `Affordable, well-maintained rental cars in ${locationName}. Book online with Rentwin and pick up your car at ${locationName}.`
          : `${locationName} bölgesinde uygun fiyatlı ve bakımlı kiralık araçlar. Rentwin güvencesiyle online rezervasyon yapın, aracınızı ${locationName} noktasından teslim alın.`),
      jsonLd: [
        breadcrumbLd(
          [
            { name: nav.home, path: "/" },
            { name: locale === "en" ? "Our Locations" : "Lokasyonlarımız", path: "/lokasyonlar" },
            { name: locationName },
          ],
          locale
        ),
        ...(LOCATION_LOCAL_COPY[locale][slug]?.faq ? [faqLd(LOCATION_LOCAL_COPY[locale][slug].faq)] : []),
        ...(offices[slug] ? [officeLd(slug, locale)] : []),
      ],
      bodyHtml: renderLocationDetailBody({ locationName, slug, fleet }, locale),
    };
  }

  // blog post detail
  if (/^\/blog\/[^/]+$/.test(canonicalPath)) {
    if (postMissing || !post) {
      return noindex({
        ...base(path),
        title: locale === "en" ? "Blog Post | Rentwin" : "Blog Yazısı | Rentwin Araç Kiralama",
      });
    }
    // BlogPost has no translation fields — every post exists in Turkish only,
    // so /en/blog/:slug serves the same Turkish text under the English UI.
    // Declaring that URL as an indexable English page made it a duplicate of
    // the TR one. Both URLs now canonicalize to the TR page, are tagged
    // lang="tr", and carry no hreflang pair (there is no English version).
    return {
      ...base(path),
      canonical: `${SITE_URL}${canonicalPath}`,
      htmlLang: "tr",
      ogLocale: "tr_TR",
      ogLocaleAlt: null,
      monolingual: true,
      title: `${post.title} | Rentwin Blog`,
      description: post.excerpt,
      ogImage: post.image || DEFAULT_IMAGE,
      ogImageDefault: !post.image,
      ogType: "article",
      jsonLd: [
        breadcrumbLd(
          [
            { name: nav.home, path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title },
          ],
          locale
        ),
        articleLd({ ...post, path: canonicalPath }),
      ],
      bodyHtml: renderBlogPostBody({ post }, locale),
    };
  }

  // service landing pages (/ticari-arac-kiralama, /uzun-donem-arac-kiralama)
  const landing = LANDING_PAGES[canonicalPath];
  if (landing) return buildLandingHead({ head: base(path), page: landing, canonicalPath, fleet, locale });

  // static routes
  const meta = STATIC_META[locale][canonicalPath];
  if (meta) {
    const head = {
      ...base(path),
      title: meta.title,
      description: meta.description,
      jsonLd: meta.jsonLd(locale),
    };

    if (canonicalPath === "/vehicles") {
      if (vehicles && vehicles.length) {
        head.jsonLd.push(
          itemListLd({
            name: ITEM_LIST_NAMES.vehicles[locale],
            itemListElement: vehicles.slice(0, 100).map((v, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: `${(v.brand || "").trim()} ${(v.model || "").trim()}`.trim(),
              url: `${SITE_URL}${localizePath(`/vehicles/${v.id}`, locale)}`,
            })),
          })
        );
      }
      head.bodyHtml = renderVehiclesListBody(vehicles || [], locale);
    }

    if (canonicalPath === "/lokasyonlar") {
      if (locations && locations.length) {
        head.jsonLd.push(
          itemListLd({
            name: ITEM_LIST_NAMES.locations[locale],
            itemListElement: locations.map((l, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: l.name,
              url: `${SITE_URL}${localizePath(`/lokasyonlar/${slugify(l.name)}`, locale)}`,
            })),
          })
        );
      }
      head.bodyHtml = renderLocationsListBody(locations || [], locale);
    }

    if (canonicalPath === "/kampanyalar") {
      const list = campaigns || [];
      if (list.length) {
        head.jsonLd.push(
          itemListLd({
            name: ITEM_LIST_NAMES.campaigns[locale],
            itemListElement: list.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.title,
            })),
          })
        );
      }
      head.bodyHtml = renderCampaignsBody(list, locale);
    }

    if (canonicalPath === "/blog") {
      if (posts && posts.length) {
        head.jsonLd.push(
          itemListLd({
            name: ITEM_LIST_NAMES.blog[locale],
            itemListElement: posts.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.title,
              url: `${SITE_URL}/blog/${p.slug}`, // TR canonical — posts are Turkish-only
            })),
          })
        );
      }
      head.bodyHtml = renderBlogListBody(posts || [], locale);
    }

    if (canonicalPath === "/" || canonicalPath === "/yorumlar") {
      head.jsonLd.push(autoRentalLd({ reviewSummary, reviews }));
    }
    // "/" keeps its static hero snapshot (index.html); the prerender appends
    // the rest of the homepage (renderHomeBody, below) after it. /yorumlar
    // has no snapshot of its own, so its whole #root is filled in here.
    if (canonicalPath === "/yorumlar") head.bodyHtml = renderReviewsBody(reviewSummary, reviews, locale);

    if (canonicalPath === "/sss") head.bodyHtml = renderFaqBody(locale);
    if (canonicalPath === "/about") head.bodyHtml = renderAboutBody(locale);
    if (canonicalPath === "/contact") head.bodyHtml = renderContactBody(locale);
    if (canonicalPath === "/privacy-policy") head.bodyHtml = renderPrivacyPolicyBody(locale);
    if (canonicalPath === "/") head.bodyHtml = renderHomeBody(locale, { includeHero: path !== "/" });

    return head;
  }

  // unknown path that still matched the prerender route list — safe generic
  return base(path);
};

// The footer's "Hızlı Bağlantılar" list (components/common/footer/footer.jsx,
// same order and labels), added to every prerendered page. Without it the
// blog, locations, campaigns, about and reviews pages had no internal link at
// all in the HTML a crawler gets, only their sitemap entry.
const FOOTER_LINKS = [
  ["/", "home"],
  ["/vehicles", "vehicles"],
  ["/ticari-arac-kiralama", "commercialRental"],
  ["/cift-kabin-kamyonet-kiralama", "crewCabRental"],
  ["/uzun-donem-arac-kiralama", "longTermRental"],
  ["/kurumsal-arac-kiralama", "corporateRental"],
  ["/depozitosuz-arac-kiralama", "noDepositRental"],
  ["/arac-kiralama-fiyatlari", "priceList"],
  ["/kampanyalar", "campaigns"],
  ["/lokasyonlar", "locations"],
  ["/blog", "blog"],
  ["/yorumlar", "reviews"],
  ["/about", "about"],
  ["/sss", "faq"],
  ["/contact", "contact"],
  ["/privacy-policy", "privacyPolicy"],
];

const footerLink = (path, text, locale) =>
  `<li><a href="${SITE_URL}${localizePath(path, locale)}">${htmlEsc(text)}</a></li>`;

// Quick links, then the location pages. footer.json names those plainly
// ("Manisa"): "araç kiralama" in every link would compete with the homepage
// for Aliağa searches.
const renderSiteFooter = (locale = "tr") =>
  `<footer><nav><h2>${htmlEsc(FOOTER_COPY[locale].quickLinks)}</h2><ul>` +
  FOOTER_LINKS.map(([path, key]) => footerLink(path, NAV_COPY[locale][key], locale)).join("") +
  `</ul><h2>${htmlEsc(FOOTER_COPY[locale].areas.title)}</h2><ul>` +
  FOOTER_COPY[locale].areas.items
    .map(({ slug, name }) => footerLink(`/lokasyonlar/${slug}`, name, locale))
    .join("") +
  "</ul></nav></footer>";

module.exports = {
  buildHead,
  renderSiteFooter,
  autoRentalLd,
  officeLd,
  webSiteLd,
  breadcrumbLd,
  faqLd,
  itemListLd,
  serviceLd,
  LANDING_PAGES,
  vehicleLd,
  articleLd,
  reviewLd,
  FAQ_ITEMS,
};
