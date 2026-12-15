// Endpoints shaped for the Rentwin Saha mobile app (field crew). The older
// /contracts/admin/schedule/auth stays as-is for the web dashboard and for
// already-installed app builds that still call it.

const prisma = require("../../lib/prisma");
const HttpError = require("../../lib/http-error");
const asyncHandler = require("../../middleware/async-handler");
const { modelImageKey } = require("../../lib/serializers");
const { loadModelImageMap } = require("../vehicles/vehicles.shared");
const { num, computeAllowedKm } = require("../contracts/contract-fields");
const { applyContractReturn } = require("../contracts/contracts.admin.controller");
const { round2 } = require("../../lib/dates");
// The crew's "today" is cut on the Turkey wall-clock day (see lib/dates.js),
// otherwise the list would roll over at 03:00 local.
const { wallDayStart } = require("../../lib/dates");

// A pickup nobody photographed is only worth chasing for a day; contracts
// handed over before the app existed would otherwise sit in the list forever.
// An overdue return is different — the car is still out — but past a week
// it's an office follow-up, not a field task.
const PICKUP_LOOKBACK_DAYS = 1;
const RETURN_LOOKBACK_DAYS = 7;

const OPEN_STATUS = { notIn: ["CANCELLED", "DONE"] };

const resolveCarImage = (car, modelImages) =>
  modelImages.get(modelImageKey(car.brand, car.model, car.color))?.blobUrl ||
  modelImages.get(modelImageKey(car.brand, car.model))?.blobUrl ||
  car.images?.[0]?.blobUrl ||
  null;

const customerName = (user) =>
  (user?.companyTitle || `${user?.firstName || ""} ${user?.lastName || ""}`).trim() || null;

const photoCounts = (photos) => ({
  PICKUP: photos.filter((p) => p.stage === "PICKUP").length,
  RETURN: photos.filter((p) => p.stage === "RETURN").length,
});

const SCHEDULE_INCLUDE = {
  car: { include: { images: { orderBy: { createdAt: "asc" }, take: 1 } } },
  user: { select: { firstName: true, lastName: true, companyTitle: true, phoneNumber: true } },
  photos: { select: { stage: true } },
};

// GET /field/schedule/auth -> { departures, returns }. Each row carries a
// `bucket` (overdue | today | tomorrow) on the wall-clock day and `done`
// once photos for its stage exist (or, for a return, once it is closed —
// `closed`); done rows from before today are dropped.
const getFieldSchedule = asyncHandler(async (req, res) => {
  const todayStart = wallDayStart(0);
  const tomorrowStart = wallDayStart(1);
  const windowEnd = wallDayStart(2);

  const [pickups, returns, modelImages] = await Promise.all([
    prisma.contract.findMany({
      where: {
        status: OPEN_STATUS,
        pickUpTime: { gte: wallDayStart(-PICKUP_LOOKBACK_DAYS), lt: windowEnd },
      },
      orderBy: { pickUpTime: "asc" },
      include: SCHEDULE_INCLUDE,
    }),
    // Returns closed today (from the field or the office) stay in the list as
    // done, so the crew sees what was already taken back.
    prisma.contract.findMany({
      where: {
        OR: [{ status: OPEN_STATUS }, { status: "DONE", returnedAt: { gte: todayStart } }],
        dropOffTime: { gte: wallDayStart(-RETURN_LOOKBACK_DAYS), lt: windowEnd },
      },
      orderBy: { dropOffTime: "asc" },
      include: SCHEDULE_INCLUDE,
    }),
    loadModelImageMap(),
  ]);

  const toRow = (contract, stage) => {
    const time = stage === "PICKUP" ? contract.pickUpTime : contract.dropOffTime;
    const bucket = time < todayStart ? "overdue" : time < tomorrowStart ? "today" : "tomorrow";
    const photoCount = photoCounts(contract.photos)[stage];
    return {
      id: contract.id,
      contractNo: contract.contractNo || null,
      stage,
      time,
      location: stage === "PICKUP" ? contract.pickUpLocation : contract.dropOffLocation,
      bucket,
      done: photoCount > 0 || (stage === "RETURN" && contract.status === "DONE"),
      closed: contract.status === "DONE",
      photoCount,
      flightNo: contract.flightNo || null,
      car: contract.car
        ? {
            brand: contract.car.brand,
            model: contract.car.model,
            licensePlate: contract.car.licensePlate,
            image: resolveCarImage(contract.car, modelImages),
          }
        : null,
      customer: { name: customerName(contract.user), phone: contract.user?.phoneNumber || null },
    };
  };

  const build = (contracts, stage) =>
    contracts.map((c) => toRow(c, stage)).filter((row) => !(row.done && row.bucket === "overdue"));

  res.json({ departures: build(pickups, "PICKUP"), returns: build(returns, "RETURN") });
});

// GET /field/contracts/:id/auth — what the crew needs at the car: who, when,
// where, notes, the readings recorded so far and how many photos exist.
const getFieldContract = asyncHandler(async (req, res) => {
  const [contract, modelImages] = await Promise.all([
    prisma.contract.findUnique({
      where: { id: req.params.id },
      include: {
        car: { include: { images: { orderBy: { createdAt: "asc" }, take: 1 } } },
        user: {
          select: {
            firstName: true,
            lastName: true,
            companyTitle: true,
            customerType: true,
            phoneNumber: true,
            email: true,
          },
        },
        drivers: { orderBy: { createdAt: "asc" }, select: { firstName: true, lastName: true, phone: true } },
        photos: { select: { stage: true } },
        signatures: { orderBy: { createdAt: "asc" }, select: { docType: true, signerName: true, createdAt: true } },
      },
    }),
    loadModelImageMap(),
  ]);
  if (!contract) throw new HttpError(404, "Contract not found.");

  const { car, user } = contract;
  const isCorporate = user?.customerType === "Kurumsal";
  res.json({
    id: contract.id,
    contractNo: contract.contractNo || null,
    status: contract.status,
    pickUpTime: contract.pickUpTime,
    dropOffTime: contract.dropOffTime,
    pickUpLocation: contract.pickUpLocation,
    dropOffLocation: contract.dropOffLocation,
    flightNo: contract.flightNo || null,
    customerNote: contract.customerNote || null,
    adminNote: contract.adminNote || null,
    readings: {
      pickUpKm: contract.pickUpKm,
      pickUpFuelEighths: contract.pickUpFuelEighths,
      returnKm: contract.returnKm,
      returnFuelEighths: contract.returnFuelEighths,
    },
    car: car
      ? {
          brand: car.brand,
          model: car.model,
          licensePlate: car.licensePlate,
          color: car.color || null,
          modelYear: car.modelYear || null,
          transmission: car.transmission,
          fuelType: car.fuelType,
          currentKm: car.currentKm,
          currentFuelEighths: car.currentFuelEighths,
          image: resolveCarImage(car, modelImages),
        }
      : null,
    customer: user
      ? {
          name: customerName(user),
          contactName: isCorporate ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || null : null,
          phone: user.phoneNumber || null,
          email: user.email || null,
          isCorporate,
        }
      : null,
    drivers: contract.drivers.map((d) => ({
      name: `${d.firstName} ${d.lastName}`.trim(),
      phone: d.phone || null,
    })),
    photoCounts: photoCounts(contract.photos),
    // Digital signatures (Genel Sözleşme / Ek-1 / Tutanak); signedAt is set by
    // the first one or by the office's switch.
    signedAt: contract.signedAt,
    signatures: contract.signatures.map((s) => ({ docType: s.docType, signerName: s.signerName, signedAt: s.createdAt })),
  });
});

// Shared km/fuel checks for readings and the field return.
const parseReadings = (body) => {
  const km = num(body?.km);
  const fuelEighths = num(body?.fuelEighths);
  if (km == null || !Number.isInteger(km) || km < 0 || km > 2000000) {
    throw new HttpError(400, "Geçerli bir km değeri girilmelidir.", "INVALID_KM");
  }
  if (fuelEighths == null || !Number.isInteger(fuelEighths) || fuelEighths < 0 || fuelEighths > 8) {
    throw new HttpError(400, "Yakıt göstergesi 0-8 aralığında olmalıdır.", "INVALID_FUEL");
  }
  return { km, fuelEighths };
};

// PUT /field/contracts/:id/readings/auth { stage, km, fuelEighths }.
// Only records the odometer/fuel on the contract — it never closes it. The
// office's "Araç Teslim Al" modal prefills from returnKm/returnFuelEighths;
// closing from the field goes through returnFieldContract below.
const saveFieldReadings = asyncHandler(async (req, res) => {
  const { stage } = req.body || {};
  if (stage !== "PICKUP" && stage !== "RETURN") throw new HttpError(400, "Geçersiz aşama.");

  const { km, fuelEighths } = parseReadings(req.body);

  const contract = await prisma.contract.findUnique({ where: { id: req.params.id } });
  if (!contract) throw new HttpError(404, "Contract not found.");
  if (contract.status !== "CREATED") {
    throw new HttpError(409, "Kontrat kapatılmış; km ve yakıt ofisten düzenlenmeli.", "CONTRACT_CLOSED");
  }
  if (stage === "RETURN" && contract.pickUpKm != null && km < contract.pickUpKm) {
    throw new HttpError(400, "Dönüş km alış km'sinden küçük olamaz.", "RETURN_KM_BELOW_PICKUP");
  }

  const data =
    stage === "PICKUP"
      ? { pickUpKm: km, pickUpFuelEighths: fuelEighths }
      : { returnKm: km, returnFuelEighths: fuelEighths };
  const updated = await prisma.contract.update({ where: { id: contract.id }, data });

  res.json({
    pickUpKm: updated.pickUpKm,
    pickUpFuelEighths: updated.pickUpFuelEighths,
    returnKm: updated.returnKm,
    returnFuelEighths: updated.returnFuelEighths,
  });
});

// Km overage + missing fuel for a field return, priced only from the
// contract's own limits and fees (the crew never types an amount). Same
// arithmetic as the office modal (web contract-helpers.computeReturnOverage).
const fieldReturnCharges = (contract, km, fuelEighths) => {
  const allowedKm = computeAllowedKm(contract, contract.pickUpTime, contract.dropOffTime);
  const usedKm = Math.max(0, km - contract.pickUpKm);
  const excessKm = allowedKm == null ? 0 : Math.max(0, usedKm - allowedKm);
  const kmFee = num(contract.kmOverageFee) || 0;
  const kmCharge = round2(excessKm * kmFee);
  const missingEighths = Math.max(0, contract.pickUpFuelEighths - fuelEighths);
  const fuelCharge = round2(missingEighths * (num(contract.fuelFeePerEighth) || 0));

  const charges = [];
  if (kmCharge > 0) {
    charges.push({ category: "KM_EXCESS", description: `${excessKm} km aşım × ${kmFee} ₺ (saha)`, amount: kmCharge });
  }
  if (fuelCharge > 0) {
    charges.push({ category: "FUEL", description: `${missingEighths}/8 eksik yakıt (saha)`, amount: fuelCharge });
  }
  return {
    summary: { allowedKm, usedKm, excessKm, kmCharge, missingEighths, fuelCharge, total: round2(kmCharge + fuelCharge) },
    charges: charges.map((c) => ({ ...c, quantity: 1, autoGenerated: true, source: "RETURN" })),
  };
};

const isoDay = (d) => d.toISOString().slice(0, 10);

// POST /field/contracts/:id/return/auth { km, fuelEighths, preview?, confirmEarly? }
// The crew closes the contract at the car: same write as the office's
// "Araç Teslim Al" (applyContractReturn), hand-back time = now, charges priced
// here. preview: true only returns the summary so the app can show it before
// the crew confirms. A return before the contracted day re-prices the rental,
// so it needs confirmEarly. The office can still "Geri Aç" and adjust.
const returnFieldContract = asyncHandler(async (req, res) => {
  const { km, fuelEighths } = parseReadings(req.body);

  const contract = await prisma.contract.findUnique({ where: { id: req.params.id } });
  if (!contract) throw new HttpError(404, "Contract not found.");
  if (contract.status !== "CREATED") {
    throw new HttpError(409, "Kontrat zaten kapatılmış ya da iptal edilmiş.", "CONTRACT_CLOSED");
  }
  if (contract.pickUpKm == null || contract.pickUpFuelEighths == null) {
    throw new HttpError(
      409,
      "Teslimdeki km ve yakıt kayıtlı değil; bu kontratı ofis kapatmalı.",
      "PICKUP_READINGS_MISSING"
    );
  }
  if (km < contract.pickUpKm) {
    throw new HttpError(400, "Dönüş km alış km'sinden küçük olamaz.", "RETURN_KM_BELOW_PICKUP");
  }
  const returnedAt = new Date();
  if (returnedAt < contract.pickUpTime) {
    throw new HttpError(409, "Kiralama henüz başlamadı; iade alınamaz.", "NOT_STARTED");
  }

  const isEarlyReturn = isoDay(returnedAt) < isoDay(contract.dropOffTime);
  const { summary, charges } = fieldReturnCharges(contract, km, fuelEighths);
  const result = { ...summary, isEarlyReturn, dropOffTime: contract.dropOffTime };

  if (req.body?.preview) return res.json({ preview: true, ...result });
  if (isEarlyReturn && req.body?.confirmEarly !== true) {
    throw new HttpError(409, "Erken iade: onaylanması gerekiyor.", "EARLY_RETURN_CONFIRM");
  }

  await applyContractReturn(contract, { returnKm: km, returnFuelEighths: fuelEighths, returnedAt, isEarlyReturn, charges });
  res.json({ id: contract.id, status: "DONE", ...result });
});

module.exports = { getFieldSchedule, getFieldContract, saveFieldReadings, returnFieldContract, fieldReturnCharges };
