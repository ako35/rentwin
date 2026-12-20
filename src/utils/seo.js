import { constants } from "../constants";
import { SITE_URL } from "../hooks/use-page-meta";
import { localeFromPath, localizePath } from "../i18n/locale-routing";

// (kept in src/utils as a standalone module, like fuel-eighths.js)

const { website } = constants;

// These builders run synchronously during a page's own render/mount, so
// reading the URL directly here (rather than threading a `locale` prop
// through every call site) is safe and keeps every existing caller — which
// all pass plain, unprefixed ("canonical"/TR-shaped) paths — unchanged.
const currentLocale = () =>
  typeof window !== "undefined" ? localeFromPath(window.location.pathname) : "tr";

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: website.streetAddress,
  addressLocality: website.addressLocality,
  addressRegion: website.addressRegion,
  postalCode: website.postalCode,
  addressCountry: website.addressCountry,
};

const openingHoursSpecification = website.openingHours.map((slot) => ({
  "@type": "OpeningHoursSpecification",
  dayOfWeek: slot.days,
  opens: slot.opens,
  closes: slot.closes,
}));

// The primary business entity — rendered by ReviewsTeaser (homepage) and the
// /yorumlar page; mirrors the backend bot-prerender's autoRentalLd
// (backend/src/lib/seo-ld.js) for parity. reviewSummary: {count,average} |
// null (null until the first approved review — never emit AggregateRating
// with zero reviews). reviews: latest approved Review rows (name-masked).
export const autoRentalLd = ({ reviewSummary, reviews } = {}) => ({
  "@context": "https://schema.org",
  "@type": "AutoRental",
  "@id": `${SITE_URL}/#organization`,
  name: website.businessName,
  alternateName: website.name,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo_full.png`,
  image: `${SITE_URL}/logo_full.png`,
  // Was only in the now-deleted static index.html AutoRental block — restored
  // here so nothing regresses now that this is the only place it's rendered.
  description:
    "Aliağa ve İzmir'de bakımlı filodan uygun fiyatlı araç kiralama. Şeffaf fiyat, sorunsuz teslimat.",
  email: website.email,
  telephone: website.phoneE164,
  address: postalAddress,
  ...(website.geo
    ? { geo: { "@type": "GeoCoordinates", latitude: website.geo.latitude, longitude: website.geo.longitude } }
    : {}),
  hasMap: website.mapUrl,
  areaServed: [
    { "@type": "City", name: "Aliağa" },
    { "@type": "State", name: "İzmir" },
    { "@type": "Country", name: "Türkiye" },
  ],
  priceRange: "₺₺",
  currenciesAccepted: "TRY",
  openingHoursSpecification,
  ...(website.sameAs?.length ? { sameAs: website.sameAs } : {}),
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

// A further office (website.offices, keyed by Location slug): its own
// AutoRental node on that office's location page, tied to the head-office
// entity via parentOrganization. Same phone, e-mail and hours as Aliağa.
// Mirrors backend/src/lib/seo-ld.js officeLd. null for a slug with no office.
export const officeLd = (slug) => {
  const office = website.offices[slug];
  if (!office) return null;
  return {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    "@id": `${SITE_URL}/lokasyonlar/${slug}#office`,
    name: `${website.businessName} ${office.name}`,
    url: `${SITE_URL}${localizePath(`/lokasyonlar/${slug}`, currentLocale())}`,
    image: `${SITE_URL}/logo_full.png`,
    email: website.email,
    telephone: website.phoneE164,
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
    openingHoursSpecification,
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
  };
};

export const webSiteLd = () => {
  const locale = currentLocale();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}${localizePath("/", locale)}`,
    name: website.name,
    inLanguage: locale === "en" ? "en-US" : "tr-TR",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
};

// items: [{ q, a }] — plain-text question / answer pairs.
export const faqLd = (items) => ({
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
// position + name when the items have no detail page). Mirrors the backend
// bot-prerender's itemListLd (backend/src/lib/seo-ld.js) for client parity.
export const itemListLd = ({ name, itemListElement }) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: itemListElement.length,
  itemListElement,
});

// A service landing page (/ticari-arac-kiralama, /uzun-donem-arac-kiralama).
// The provider carries its own name so the node stands on its own — these
// pages don't render the full AutoRental block that owns the @id. `path` is
// the plain/unprefixed form, localized like breadcrumbLd. Mirrors the bot
// prerender's serviceLd (backend/src/lib/seo-ld.js).
export const serviceLd = ({ name, serviceType, description, path, areaServed = ["Aliağa", "İzmir"] }) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  serviceType,
  description,
  url: `${SITE_URL}${localizePath(path, currentLocale())}`,
  provider: { "@type": "AutoRental", "@id": `${SITE_URL}/#organization`, name: website.businessName },
  areaServed: areaServed.map((city) => ({ "@type": "City", name: city })),
});

// items: [{ name, path }] — the current page is the last item. `path` is
// always the plain/unprefixed (TR) form; auto-localized to whichever
// language the current URL is in (see currentLocale above).
export const breadcrumbLd = (items) => {
  const locale = currentLocale();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: `${SITE_URL}${localizePath(item.path, locale)}` } : {}),
    })),
  };
};

export const vehicleLd = ({
  name,
  brand,
  model,
  image,
  transmission,
  fuelType,
  modelYear,
  color,
  dailyPrice,
  path,
}) => ({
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
  url: `${SITE_URL}${localizePath(path, currentLocale())}`,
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
    seller: { "@id": `${SITE_URL}/#organization` },
  },
});

// Mirrors the backend bot-prerender's articleLd (backend/src/lib/seo-ld.js)
// for client parity — a /blog/:slug post.
// Blog posts are Turkish-only, so the article always points at its TR URL
// (the canonical of both /blog/:slug and /en/blog/:slug).
export const articleLd = ({ title, excerpt, image, publishedAt, updatedAt, path }) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: title,
  description: excerpt,
  inLanguage: "tr-TR",
  ...(image ? { image } : {}),
  datePublished: new Date(publishedAt).toISOString(),
  dateModified: new Date(updatedAt || publishedAt).toISOString(),
  author: { "@id": `${SITE_URL}/#organization` },
  publisher: { "@id": `${SITE_URL}/#organization` },
  mainEntityOfPage: `${SITE_URL}${path}`,
});

// Embedded inside autoRentalLd()'s `review` array — never emitted on its own.
export const reviewLd = ({ name, rating, body, createdAt }) => ({
  "@type": "Review",
  author: { "@type": "Person", name },
  reviewRating: { "@type": "Rating", ratingValue: rating, bestRating: 5, worstRating: 1 },
  reviewBody: body,
  datePublished: new Date(createdAt).toISOString(),
});
