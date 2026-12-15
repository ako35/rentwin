const { Router } = require("express");
const authenticate = require("../../middleware/authenticate");
const requireAdmin = require("../../middleware/require-admin");
const requireStaff = require("../../middleware/require-staff");
const upload = require("../../middleware/upload");
const {
  requireSignSession,
  createSignSession,
  getSignContract,
  saveSignedDocument,
  listSignaturesAdmin,
} = require("./contract-signatures.controller");

const router = Router();

// Saha app: open a signing session for the customer (web page /imza).
router.post("/field/contracts/:id/sign-session/auth", authenticate, requireStaff, createSignSession);

// The signing page itself, authorized only by the session token (x-sign-token).
router.get("/sign/contract", requireSignSession, getSignContract);
router.post(
  "/sign/documents",
  requireSignSession,
  upload.fields([
    { name: "signature", maxCount: 1 },
    { name: "document", maxCount: 1 },
  ]),
  saveSignedDocument
);

// Office: signed documents on the contract screen.
router.get("/contracts/admin/:id/signatures/auth", authenticate, requireAdmin, listSignaturesAdmin);

module.exports = router;
