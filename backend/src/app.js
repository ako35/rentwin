require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const HttpError = require("./lib/http-error");
const { putPrivateText, getPrivateText } = require("./lib/storage");
const { verifyToken } = require("./lib/jwt");
const { createActivityStamp } = require("./modules/activity-stamp/activity-stamp");

const authRoutes = require("./modules/auth/auth.routes");
const documentAiRoutes = require("./modules/document-ai/document-ai.routes");
const usersRoutes = require("./modules/users/users.routes");
const userDocumentsRoutes = require("./modules/user-documents/user-documents.routes");
const vehiclesRoutes = require("./modules/vehicles/vehicles.routes");
const vehicleModelImagesRoutes = require("./modules/vehicle-model-images/vehicle-model-images.routes");
const vehicleDocumentsRoutes = require("./modules/vehicle-documents/vehicle-documents.routes");
const vehicleRecordsRoutes = require("./modules/vehicle-records/vehicle-records.routes");
const filesRoutes = require("./modules/files/files.routes");
const reservationsRoutes = require("./modules/reservations/reservations.routes");
const contractsRoutes = require("./modules/contracts/contracts.routes");
const contractRecordsRoutes = require("./modules/contract-records/contract-records.routes");
const contractPhotosRoutes = require("./modules/contract-photos/contract-photos.routes");
const fieldRoutes = require("./modules/field/field.routes");
const contractSignatureRoutes = require("./modules/contract-signatures/contract-signatures.routes");
const contactMessagesRoutes = require("./modules/contact-messages/contact-messages.routes");
const excelRoutes = require("./modules/excel/excel.routes");
const branchesRoutes = require("./modules/branches/branches.routes");
const locationsRoutes = require("./modules/locations/locations.routes");
const corporatesRoutes = require("./modules/corporates/corporates.routes");
const extrasRoutes = require("./modules/extras/extras.routes");
const announcementsRoutes = require("./modules/announcements/announcements.routes");
const campaignsRoutes = require("./modules/campaigns/campaigns.routes");
const blogRoutes = require("./modules/blog/blog.routes");
const reviewsRoutes = require("./modules/reviews/reviews.routes");
const ledgerRoutes = require("./modules/ledger/ledger.routes");
const settingsRoutes = require("./modules/settings/settings.routes");
const kabisSystemsRoutes = require("./modules/kabis-systems/kabis-systems.routes");
const telematicsRoutes = require("./modules/telematics/telematics.routes");
const { getSitemap } = require("./modules/sitemap/sitemap.controller");
const { renderPage } = require("./modules/prerender/prerender.controller");
const { purgeSoldVehicles } = require("./modules/maintenance/purge.controller");
const notFound = require("./middleware/not-found");
const errorHandler = require("./middleware/error-handler");

const app = express();

// Behind Vercel's single proxy layer — needed for correct client IPs
// (rate limiting) and for `req.protocol`/HSTS.
app.set("trust proxy", 1);

// Security headers. CSP is left to the frontend host (the SPA is served
// separately by Vercel); CORP is relaxed so cross-origin <img> from /api/files
// keeps working (e.g. local dev on a different port).
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      // A 403 the error handler answers quietly, not a logged 500.
      return callback(new HttpError(403, "Origin not allowed."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    // x-sign-token: the customer signing page (/imza), see contract-signatures.
    allowedHeaders: ["Content-Type", "Authorization", "x-sign-token"],
  })
);

app.use(express.json());

// Mounted under /api so this app can be deployed alongside the frontend in a
// single Vercel project (api/index.js at the repo root) without route
// collisions against SPA paths like /user or /auth/login.
const api = express.Router();

const activityStamp = createActivityStamp({ write: putPrivateText, read: getPrivateText, verify: verifyToken });
api.use(activityStamp.mark);
api.get("/activity-stamp", activityStamp.get);

api.get("/health", (req, res) => res.json({ status: "ok" }));

// Scheduled maintenance (Vercel Cron -> vercel.json "crons"). Secret-gated
// inside the handler.
api.get("/cron/purge-sold-vehicles", purgeSoldVehicles);

api.use(authRoutes);
api.use(documentAiRoutes);
api.use(usersRoutes);
api.use(userDocumentsRoutes);
api.use(vehiclesRoutes);
api.use(vehicleModelImagesRoutes);
api.use(vehicleDocumentsRoutes);
api.use(vehicleRecordsRoutes);
api.use(filesRoutes);
api.use(reservationsRoutes);
api.use(contractsRoutes);
// Mounted before contractRecordsRoutes' generic "/:contractId/:resource/auth"
// catch-all so the literal "photos" segment is matched here first (same
// pattern as vehicle-documents vs. vehicle-records).
api.use(contractPhotosRoutes);
api.use(contractRecordsRoutes);
api.use(fieldRoutes);
api.use(contractSignatureRoutes);
api.use(contactMessagesRoutes);
api.use(excelRoutes);
api.use(branchesRoutes);
api.use(locationsRoutes);
api.use(corporatesRoutes);
api.use(extrasRoutes);
api.use(announcementsRoutes);
api.use(campaignsRoutes);
api.use(blogRoutes);
api.use(reviewsRoutes);
api.use(ledgerRoutes);
api.use(settingsRoutes);
api.use(kabisSystemsRoutes);
api.use(telematicsRoutes);

app.use("/api", api);

// Served at the site root (see vercel.json rewrite) so search engines find it
// at https://rentwin.com.tr/sitemap.xml.
app.get("/sitemap.xml", getSitemap);

// Bot prerender. vercel.json routes only crawler/social user-agents on these
// paths here; human browsers keep getting the static SPA shell untouched.
// Each TR path is mirrored under "/en" (the marketing tree's English twin —
// see src/router/index.jsx). "/" is included too: it used to be considered
// "prerendered enough" by index.html's own static hero snapshot, but the
// homepage's AggregateRating JSON-LD needs a live DB read (approved review
// count/average), which a build-committed static file can never carry — see
// seo-ld.js buildHead + reviews/reviews.shared.js loadReviewSeoData.
app.get(
  [
    "/",
    "/en",
    "/vehicles",
    "/en/vehicles",
    "/vehicles/:id",
    "/en/vehicles/:id",
    "/lokasyonlar",
    "/en/lokasyonlar",
    "/lokasyonlar/:slug",
    "/en/lokasyonlar/:slug",
    "/blog",
    "/en/blog",
    "/blog/:slug",
    "/en/blog/:slug",
    "/kampanyalar",
    "/en/kampanyalar",
    "/yorumlar",
    "/en/yorumlar",
    "/about",
    "/en/about",
    "/contact",
    "/en/contact",
    "/sss",
    "/en/sss",
    "/ticari-arac-kiralama",
    "/en/ticari-arac-kiralama",
    "/cift-kabin-kamyonet-kiralama",
    "/en/cift-kabin-kamyonet-kiralama",
    "/uzun-donem-arac-kiralama",
    "/en/uzun-donem-arac-kiralama",
    "/kurumsal-arac-kiralama",
    "/en/kurumsal-arac-kiralama",
    "/depozitosuz-arac-kiralama",
    "/en/depozitosuz-arac-kiralama",
    "/arac-kiralama-fiyatlari",
    "/en/arac-kiralama-fiyatlari",
    "/privacy-policy",
    "/en/privacy-policy",
  ],
  renderPage
);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
