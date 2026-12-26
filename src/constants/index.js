const errors = {
  notFound: {
    code: 404,
    title: "Oops! Page Not Found",
    desc: "The page you are looking for might have been removed had its name changed or is temporarily unavailable. Please try again later.",
  },
  forbidden: {
    code: 403,
    title: "Oops! Forbidden Access!",
    desc: "You don't have permission to access this page. If you think otherwise, please contact the administrator.",
  },
};

const fuelTypes = [
  {
    id: 1,
    name: "Diesel",
    value: "Diesel",
  },
  {
    id: 2,
    name: "Gasoline",
    value: "Gasoline",
  },
  {
    id: 3,
    name: "Hybrid",
    value: "Hybrid",
  },
  {
    id: 4,
    name: "Electricity",
    value: "Electricity",
  },
  {
    id: 5,
    name: "LPG",
    value: "LPG",
  },
  {
    id: 6,
    name: "CNG",
    value: "CNG",
  },
  {
    id: 7,
    name: "Hydrogen",
    value: "Hydrogen",
  },
];


const insuranceTypes = [
  { id: 1, name: "Traffic", value: "Traffic" },
  { id: 2, name: "Kasko", value: "Kasko" },
];

const maintenanceTypes = [
  { id: 1, name: "Periodic", value: "Periodic" },
  { id: 2, name: "Repair", value: "Repair" },
  { id: 3, name: "Tire", value: "Tire" },
  { id: 4, name: "Other", value: "Other" },
];

const inspectionTypes = [
  { id: 1, name: "Periodic", value: "Periodic" },
  { id: 2, name: "Emission", value: "Emission" },
];

const inspectionResults = [
  { id: 1, name: "Pass", value: "Pass" },
  { id: 2, name: "Fail", value: "Fail" },
  { id: 3, name: "Defective", value: "Defective" },
];

const taxInstallments = [
  { id: 1, name: "1", value: 1 },
  { id: 2, name: "2", value: 2 },
];

const contractStatus = [
  { id: 1, name: "CREATED", value: "CREATED" },
  { id: 2, name: "CANCELLED", value: "CANCELLED" },
  { id: 3, name: "DONE", value: "DONE" },
];

const reservationStatus = [
  { id: 1, name: "PENDING", value: "PENDING" },
  { id: 2, name: "CONFIRMED", value: "CONFIRMED" },
  { id: 3, name: "CANCELLED", value: "CANCELLED" },
  { id: 4, name: "CONVERTED", value: "CONVERTED" },
];

const roles = [
  {
    id: 1,
    name: "Customer",
    value: "Customer",
  },
  {
    id: 2,
    name: "Administrator",
    value: "Administrator",
  },
];

const routes = {
  // ADMIN ROUTES
  adminAnnouncements: "/admin/announcements",
  adminBlog: "/admin/blog",
  adminCampaigns: "/admin/campaigns",
  adminReviews: "/admin/reviews",
  adminGoogleReviews: "/admin/reviews/google",
  adminComingSoon: "/admin/coming-soon",
  adminContactMessages: "/admin/contact-messages",
  adminDashboard: "/admin",
  adminExtras: "/admin/extras",
  adminPriceList: "/admin/price-list",
  adminFinance: "/admin/finans",
  adminBranches: "/admin/branches",
  adminRentalLocations: "/admin/rental-locations",
  adminContracts: "/admin/contracts",
  adminReservations: "/admin/reservations",
  adminUsers: "/admin/users",
  adminVehicles: "/admin/vehicles",
  adminVehicleModelImages: "/admin/vehicles/model-images",
  adminVehicleStatusBoard: "/admin/vehicles/status",
  adminFleetMap: "/admin/vehicles/map",
  adminGpsAlerts: "/admin/vehicles/gps-alerts",
  adminSettings: "/admin/settings",

  // COMMON ROUTES
  about: "/about",
  blog: "/blog",
  campaigns: "/kampanyalar",
  commercialRental: "/ticari-arac-kiralama",
  crewCabRental: "/cift-kabin-kamyonet-kiralama",
  contact: "/contact",
  faq: "/sss",
  locations: "/lokasyonlar",
  longTermRental: "/uzun-donem-arac-kiralama",
  corporateRental: "/kurumsal-arac-kiralama",
  noDepositRental: "/depozitosuz-arac-kiralama",
  priceList: "/arac-kiralama-fiyatlari",
  forbidden: "/forbidden",
  home: "/",
  login: "/auth/login",
  privacyPolicy: "/privacy-policy",
  register: "/auth/register",
  reviews: "/yorumlar",
  userProfile: "/user",
  userReservations: "/user/reservations",
  vehicles: "/vehicles",
};

// 2026-10-14: corrected to the real registered/physical office — this used
// to say "Kültür Mah. 260 Sk. No: 3 E" (a stale address), which mismatched
// website.legalAddress below and the business's actual Google Business
// Profile location, contributing to that profile being suspended for an
// address-verification issue.
// Locations without an office where cars are delivered only on monthly and
// longer rentals. KEEP IN SYNC with reservations.controller.js (backend).
const monthlyOnly = { locations: ["Bursa", "Foça", "Çandarlı"], minDays: 28 };

const rentwinAddress = "ATATÜRK MAH. 356 SK. NO: 16/31 ALİAĞA / İZMİR";

// Geocoded from the confirmed Atatürk Mah. 356 Sk. No: 16/31 address.
const rentwinGeo = { latitude: 38.7928859, longitude: 26.9683881 };
const rentwinMapsUrl = "https://maps.google.com/?cid=3109543909970773042";

// Rentwin's own social profiles. Fill one in only once the profile is live and
// carries the same name/address/phone as the site — every filled entry shows
// as a footer icon and joins `sameAs` below. Mirrored in backend/src/lib/site.js.
const rentwinSocial = {
  facebook: "https://www.facebook.com/rentwin.aliaga",
  instagram: "https://www.instagram.com/rentwin_tr/",
  youtube: "https://www.youtube.com/@rentwin_tr",
  x: "",
};

const website = {
  name: "Rentwin",
  // The business's full name — on the office sign since 2026-11-17 and the
  // Google Business Profile name. Used for the AutoRental (local business)
  // JSON-LD; `name` stays the short brand (site name, prints, alt texts).
  // Mirrored in backend/src/lib/site.js.
  businessName: "Rentwin Araç Kiralama",
  url: "https://rentwin.com.tr",
  address: rentwinAddress,
  streetAddress: "Atatürk Mah. 356 Sk. No: 16/31",
  addressLocality: "Aliağa",
  addressRegion: "İzmir",
  postalCode: "35800",
  addressCountry: "TR",
  phone: "0507 350 31 35",
  phoneE164: "+905073503135",
  // Second line (owner, 2026-12-14), also on WhatsApp. The site's WhatsApp
  // buttons keep opening the main number.
  // Mirrored in backend/src/lib/site.js.
  phone2: "0552 961 50 50",
  phone2E164: "+905529615050",
  whatsapp: "https://wa.me/905073503135",
  // Opens the "write a review" box of Rentwin's Google Business Profile.
  googleReviewUrl: "https://g.page/r/CTKESQe2UScrEBM/review",
  geo: rentwinGeo,
  mapUrl: rentwinMapsUrl,
  mapEmbedUrl: `https://www.google.com/maps?q=${rentwinGeo.latitude},${rentwinGeo.longitude}&z=16&output=embed`,
  email: "info@rentwin.com.tr",
  // For schema.org openingHoursSpecification. Open 24 hours every day
  // (owner's decision, 2026-11-22; matches the Google Business Profile) —
  // schema.org writes "open all day" as 00:00–23:59.
  openingHours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  social: rentwinSocial,
  // Verified public profiles only — an unverifiable sameAs hurts rich results.
  sameAs: [rentwinMapsUrl, ...Object.values(rentwinSocial).filter(Boolean)],
};

// Offices besides the Aliağa head office, keyed by their Location slug
// (/lokasyonlar/<slug>). Same phone, e-mail and 24/7 hours as Aliağa unless an
// entry says otherwise. Mirrored in backend/src/lib/site.js `offices`.
//
// manisa (owner, 2026-12-06): run by MOVİLO, so a new contract picked up there
// preselects MOVİLO as the lessor. Cars are mostly brought over per booking.
// No geo yet — Google only places the address approximately; add the pin
// (and a mapUrl) once the shop has its own Google Business Profile.
website.offices = {
  manisa: {
    name: "Manisa",
    address: "MURADİYE MAH. 89 SK. TEVFİK ÇİFTÇİ NO: 27A YUNUSEMRE / MANİSA",
    streetAddress: "Muradiye Mah. 89 Sk. Tevfik Çiftçi No: 27A",
    addressLocality: "Yunusemre",
    addressRegion: "Manisa",
    postalCode: "45140",
    addressCountry: "TR",
    mapQuery: "Muradiye Mah. 89 Sk. No:27A, 45140 Yunusemre/Manisa",
    lessorCompany: "MOVILO",
  },
};

// Legacy combined legal identity — kept only so a contract created before
// lessorCompany existed (Contract.lessorCompany === null) keeps printing
// exactly what it always did. New/edited contracts print one specific
// company via website.lessorCompanies below instead.
website.legalName =
  "MOVİLO ULAŞIM TEKNOLOJİ ANONİM ŞİRKETİ ve ŞAİR TURİZM OTO KİRALAMA NAKLİYAT İLETİŞİM İNŞAAT TAAHHÜT SANAYİ VE TİCARET LİMİTED ŞİRKETİ";
website.legalNameShort = "MOVİLO ULAŞIM TEKNOLOJİ A.Ş. & ŞAİR TURİZM OTO KİRALAMA LTD. ŞTİ.";
// Same real-world office as website.address above (no longer a separately
// hand-typed string) — the two had drifted apart before the 2026-10-14 fix.
website.legalAddress = `${website.streetAddress}, ${website.addressLocality} / ${website.addressRegion}`;

// The two companies that can individually issue a contract under the RENTWİN
// trade name (Contract.lessorCompany) — same registered office address as
// the combined identity above.
website.lessorCompanies = {
  SAIR: {
    legalName: "ŞAİR TURİZM OTO KİRALAMA NAKLİYAT İLETİŞİM İNŞAAT TAAHHÜT SANAYİ VE TİCARET LİMİTED ŞİRKETİ",
    legalNameShort: "ŞAİR TURİZM OTO KİRALAMA LTD. ŞTİ.",
  },
  MOVILO: {
    legalName: "MOVİLO ULAŞIM TEKNOLOJİ ANONİM ŞİRKETİ",
    legalNameShort: "MOVİLO ULAŞIM TEKNOLOJİ A.Ş.",
  },
};

const transmissionTypes = [
  {
    id: 1,
    name: "Manual",
    value: "Manual",
  },
  {
    id: 2,
    name: "SemiAutomatic",
    value: "SemiAutomatic",
  },
  {
    id: 3,
    name: "Automatic",
    value: "Automatic",
  },
];

// Drives which four-view line drawing prints on the Araç Teslim/İade Tutanağı
// (see VehicleDiagram.jsx) — must match the Prisma VehicleBodyType enum.
const vehicleBodyTypes = [
  { id: 1, name: "BINEK", value: "BINEK" },
  { id: 2, name: "SUV", value: "SUV" },
  { id: 3, name: "PANELVAN_MINIBUS", value: "PANELVAN_MINIBUS" },
  { id: 4, name: "KAMYONET", value: "KAMYONET" },
];

export const constants = {
  fuelTypes,
  errors,
  monthlyOnly,
  inspectionResults,
  inspectionTypes,
  insuranceTypes,
  maintenanceTypes,
  contractStatus,
  reservationStatus,
  roles,
  routes,
  taxInstallments,
  transmissionTypes,
  vehicleBodyTypes,
  website,
};
