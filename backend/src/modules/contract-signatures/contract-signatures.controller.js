// Digital customer signatures on the three printed documents (Genel Sözleşme,
// Ek-1, Teslim Tutanağı), collected in the Rentwin Saha app.
//
// Flow: the crew's app asks for a signing session (Staff/Administrator auth),
// gets a short-lived URL to the web page /imza#<token> and opens it in a
// WebView. That page renders the same document components as the office's
// print screen, the customer signs each one, and the page uploads the bare
// signature + a snapshot of the signed page here with the session token.
//
// The session token is NOT a login token: it is signed with a derived secret,
// carries no `sub`, and only opens the two /sign/* endpoints for one contract.

const jwt = require("jsonwebtoken");
const prisma = require("../../lib/prisma");
const HttpError = require("../../lib/http-error");
const asyncHandler = require("../../middleware/async-handler");
const { SITE_URL } = require("../../lib/site");
const { uploadPrivateFile, getPrivateDownloadUrl } = require("../../lib/storage");
const { kbsStamp } = require("../contracts/kbs");

const DOC_TYPES = ["sozlesme", "ek1", "tutanak"];
const SESSION_MINUTES = 30;
const SIGNATURE_MAX_BYTES = 512 * 1024;
const DOCUMENT_MAX_BYTES = 3 * 1024 * 1024;

const sessionSecret = () => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set.");
  return `${process.env.JWT_SECRET}:contract-sign`;
};

const signSessionToken = ({ contractId, user }) =>
  jwt.sign(
    { scope: "contract-sign", cid: contractId, uid: user.id, by: kbsStamp(user) },
    sessionSecret(),
    { expiresIn: `${SESSION_MINUTES}m` }
  );

const readSessionToken = (req) => {
  const token = req.get("x-sign-token");
  if (!token) throw new HttpError(401, "İmza oturumu bulunamadı.", "SIGN_SESSION_MISSING");
  try {
    const payload = jwt.verify(token, sessionSecret());
    if (payload.scope !== "contract-sign" || !payload.cid) throw new Error("scope");
    return payload;
  } catch {
    throw new HttpError(401, "İmza oturumunun süresi doldu. Uygulamadan yeniden açın.", "SIGN_SESSION_EXPIRED");
  }
};

// Middleware for the /sign/* routes: req.signSession = { cid, uid, by }.
const requireSignSession = (req, res, next) => {
  try {
    req.signSession = readSessionToken(req);
    next();
  } catch (err) {
    next(err);
  }
};

const signatureSummary = (s) => ({
  id: s.id,
  docType: s.docType,
  signerName: s.signerName,
  signedAt: s.createdAt,
  collectedByName: s.collectedByName || null,
});

// POST /field/contracts/:id/sign-session/auth -> { url, expiresAt }
const createSignSession = asyncHandler(async (req, res) => {
  const contract = await prisma.contract.findUnique({ where: { id: req.params.id }, select: { id: true, status: true } });
  if (!contract) throw new HttpError(404, "Contract not found.");
  if (contract.status === "CANCELLED") throw new HttpError(409, "İptal edilmiş kontrat imzalatılamaz.", "CONTRACT_CANCELLED");

  const token = signSessionToken({ contractId: contract.id, user: req.user });
  // Token in the fragment: never sent to a server, so it stays out of access logs.
  res.json({
    url: `${SITE_URL}/imza#${token}`,
    expiresAt: new Date(Date.now() + SESSION_MINUTES * 60000).toISOString(),
  });
});

// Only what the printed documents show — no office notes, finance, KABİS
// stamps or invoices. Mirrors the fields contracts/print/page.jsx reads.
const printContract = (c) => ({
  id: c.id,
  contractNo: c.contractNo,
  status: c.status,
  rentalType: c.rentalType,
  vatRate: c.vatRate,
  pickUpTime: c.pickUpTime,
  dropOffTime: c.dropOffTime,
  pickUpLocation: c.pickUpLocation,
  dropOffLocation: c.dropOffLocation,
  pickUpKm: c.pickUpKm,
  pickUpFuelEighths: c.pickUpFuelEighths,
  kbsNotifiedAt: c.kbsNotifiedAt,
  lessorCompany: c.lessorCompany,
  dailyPrice: c.dailyPrice,
  monthlyPrice: c.monthlyPrice,
  unlimitedKm: c.unlimitedKm,
  dailyKmLimit: c.dailyKmLimit,
  monthlyKmLimit: c.monthlyKmLimit,
  kmOverageFee: c.kmOverageFee,
  fuelFeePerEighth: c.fuelFeePerEighth,
  deposit: c.deposit,
  damageDeductible: c.damageDeductible,
  extensions: (c.extensions || []).map((e) => ({ previousDropOff: e.previousDropOff })),
  // Latest mid-contract swap only: the documents start from its date.
  vehicleChanges: (c.vehicleChanges || []).slice(0, 1).map((v) => ({ changeDate: v.changeDate })),
  drivers: (c.drivers || []).map((d) => ({
    firstName: d.firstName,
    lastName: d.lastName,
    nationalId: d.nationalId,
    phone: d.phone,
  })),
  car: c.car
    ? {
        brand: c.car.brand,
        model: c.car.model,
        licensePlate: c.car.licensePlate,
        modelYear: c.car.modelYear,
        transmission: c.car.transmission,
        fuelType: c.car.fuelType,
        color: c.car.color,
        chassisNo: c.car.chassisNo,
        bodyType: c.car.bodyType,
      }
    : null,
  customer: c.user
    ? {
        customerType: c.user.customerType,
        companyTitle: c.user.companyTitle,
        firstName: c.user.firstName,
        lastName: c.user.lastName,
        nationalId: c.user.nationalId,
        authorizedNationalId: c.user.authorizedNationalId,
        taxOffice: c.user.taxOffice,
        phoneNumber: c.user.phoneNumber,
        address: c.user.address,
        district: c.user.district,
        city: c.user.city,
      }
    : null,
});

// GET /sign/contract -> { contract, signatures, signedAt }
const getSignContract = asyncHandler(async (req, res) => {
  const contract = await prisma.contract.findUnique({
    where: { id: req.signSession.cid },
    include: {
      car: true,
      user: true,
      extensions: { orderBy: { createdAt: "desc" } },
      vehicleChanges: { orderBy: { changeDate: "desc" }, take: 1, select: { changeDate: true } },
      drivers: { orderBy: { createdAt: "asc" } },
      signatures: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!contract) throw new HttpError(404, "Contract not found.");
  res.json({
    contract: printContract(contract),
    signatures: contract.signatures.map(signatureSummary),
    signedAt: contract.signedAt,
  });
});

const isImage = (file, types) => file && types.includes(file.mimetype);

// POST /sign/documents (multipart: docType, signerName, signature PNG,
// document JPEG/PNG). The first signature on any document marks the
// contract signed (signedAt/signedBy), same fields the office's switch sets.
const saveSignedDocument = asyncHandler(async (req, res) => {
  const { cid, uid, by } = req.signSession;
  const docType = String(req.body?.docType || "");
  const signerName = String(req.body?.signerName || "").replace(/\s+/g, " ").trim().slice(0, 120);
  const signature = req.files?.signature?.[0];
  const document = req.files?.document?.[0];

  if (!DOC_TYPES.includes(docType)) throw new HttpError(400, "Geçersiz belge türü.", "INVALID_DOC_TYPE");
  if (signerName.length < 3) throw new HttpError(400, "İmzalayanın adı soyadı girilmelidir.", "SIGNER_NAME_REQUIRED");
  if (!isImage(signature, ["image/png"]) || signature.size > SIGNATURE_MAX_BYTES) {
    throw new HttpError(400, "İmza görüntüsü geçersiz.", "INVALID_SIGNATURE");
  }
  if (!isImage(document, ["image/jpeg", "image/png"]) || document.size > DOCUMENT_MAX_BYTES) {
    throw new HttpError(400, "İmzalı belge görüntüsü geçersiz.", "INVALID_DOCUMENT");
  }

  const contract = await prisma.contract.findUnique({ where: { id: cid }, select: { id: true, status: true, signedAt: true } });
  if (!contract) throw new HttpError(404, "Contract not found.");
  if (contract.status === "CANCELLED") throw new HttpError(409, "İptal edilmiş kontrat imzalatılamaz.", "CONTRACT_CANCELLED");

  const prefix = `contracts/${cid}/signatures`;
  const [sig, doc] = await Promise.all([uploadPrivateFile(signature, prefix), uploadPrivateFile(document, prefix)]);

  const created = await prisma.$transaction(async (tx) => {
    const row = await tx.contractSignature.create({
      data: {
        contractId: cid,
        docType,
        signerName,
        signaturePathname: sig.pathname,
        documentPathname: doc.pathname,
        collectedById: uid || null,
        collectedByName: by || null,
      },
    });
    // Only the null -> set transition: a date the office already entered stays.
    await tx.contract.updateMany({
      where: { id: cid, signedAt: null },
      data: { signedAt: row.createdAt, signedBy: `Dijital imza${by ? ` (${by})` : ""}` },
    });
    return row;
  });

  const signatures = await prisma.contractSignature.findMany({ where: { contractId: cid }, orderBy: { createdAt: "asc" } });
  res.status(201).json({ signature: signatureSummary(created), signatures: signatures.map(signatureSummary) });
});

// GET /contracts/admin/:id/signatures/auth -> rows with short-lived URLs.
const listSignaturesAdmin = asyncHandler(async (req, res) => {
  const rows = await prisma.contractSignature.findMany({
    where: { contractId: req.params.id },
    orderBy: { createdAt: "desc" },
  });
  res.json(
    await Promise.all(
      rows.map(async (s) => ({
        ...signatureSummary(s),
        documentUrl: await getPrivateDownloadUrl(s.documentPathname, { inline: true }),
        signatureUrl: await getPrivateDownloadUrl(s.signaturePathname, { inline: true }),
      }))
    )
  );
});

module.exports = {
  DOC_TYPES,
  signSessionToken,
  readSessionToken,
  requireSignSession,
  createSignSession,
  getSignContract,
  saveSignedDocument,
  listSignaturesAdmin,
  printContract,
};
