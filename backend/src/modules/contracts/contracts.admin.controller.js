const prisma = require("../../lib/prisma");
const { deletePrivateFile } = require("../../lib/storage");
const HttpError = require("../../lib/http-error");
const { parseFrontendDateTime, resolveWindow, wallDayStart } = require("../../lib/dates");
const {
  serializeScheduleRow,
  serializeVehicle,
  serializeHgsPendingRow,
  serializeInvoicePendingRow,
  serializeKbsPendingRow,
  serializeKbsReleasePendingRow,
  serializeSignPendingRow,
} = require("../../lib/serializers");
const { parsePageParams, buildPageResponse } = require("../../lib/pagination");
const asyncHandler = require("../../middleware/async-handler");
const { ALLOWED_SORT_FIELDS } = require("./contracts.shared");
const {
  nextContractNo,
  num,
  hgsRangesCoverPeriod,
  hgsCoverageReach,
  openInvoiceDueDay,
} = require("./contract-fields");
const { recomputeContractFinancials } = require("./contract-financials");
const { round2 } = require("../../lib/dates");
const { syncContractDebit, voidContractLedger, restoreContractLedger } = require("../../lib/ledger");
const { getBusyVehicleIds } = require("../../lib/availability");
const { loadModelImageMap } = require("../vehicles/vehicles.shared");
const { readSettings } = require("../settings/settings.controller");
const { kbsSwapPending } = require("./kbs");
const { noteManualKm } = require("../telematics/telematics.sync");
const { swappedOutPeriods } = require("./vehicle-usage");

const RETURN_CHARGE_CATEGORIES = [
  "KM_EXCESS",
  "FUEL",
  "ONE_WAY",
  "DAMAGE",
  "ROADSIDE",
  "CLEANING",
  "HGS_OGS",
  "TRAFFIC_FINE",
  "DEPOSIT",
  "OTHER",
];

// Assign a fresh contract number, retrying on the rare create-race collision.
const createContractWithNo = async (data, client = prisma) => {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await client.contract.create({ data: { ...data, contractNo: await nextContractNo(client) } });
    } catch (err) {
      const dup = err.code === "P2002" && String(err.meta?.target ?? "").includes("contractNo");
      if (dup && attempt < 5) continue;
      throw err;
    }
  }
};

const getContractsByPage = asyncHandler(async (req, res) => {
  const { page, size, direction, sortField } = parsePageParams(req.query, {
    defaultSize: 20,
    allowedSortFields: ALLOWED_SORT_FIELDS,
    // Default view: most recent pick-up first.
    defaultSortField: "pickUpTime",
    defaultDirection: "DESC",
  });

  const { branchId, status, plate, customer } = req.query;
  const statusFilter = ["CREATED", "CANCELLED", "DONE"].includes(status) ? status : null;
  const where = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(branchId ? { car: { branchId } } : {}),
    ...(plate
      ? { car: { ...(branchId ? { branchId } : {}), licensePlate: { contains: plate, mode: "insensitive" } } }
      : {}),
    ...(customer
      ? {
          OR: [
            { corporate: { title: { contains: customer, mode: "insensitive" } } },
            { user: { companyTitle: { contains: customer, mode: "insensitive" } } },
            { user: { firstName: { contains: customer, mode: "insensitive" } } },
            { user: { lastName: { contains: customer, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [content, totalElements] = await Promise.all([
    prisma.contract.findMany({
      where,
      skip: page * size,
      take: size,
      orderBy: [{ [sortField]: direction }, { id: "asc" }],
      include: {
        car: { select: { brand: true, model: true, licensePlate: true, branch: { select: { code: true } } } },
        user: { select: { firstName: true, lastName: true, companyTitle: true } },
        corporate: { select: { title: true } },
        // Payment credits, wherever they were recorded from: the contract's own
        // Tahsilat tab (ContractPayment, mirrored here as AUTO_PAYMENT) AND a
        // manual collection tagged to this contract from the Finans/Cari screen
        // (source MANUAL). Summing the ledger instead of Contract.payments is
        // what makes a Finance-side tahsilat show up in this list's balance.
        ledgerEntries: {
          where: { category: "PAYMENT", direction: "CREDIT" },
          select: { amount: true },
        },
        extensions: { select: { extraDays: true } },
      },
    }),
    prisma.contract.count({ where }),
  ]);

  const dayCount = (r) =>
    Math.max(1, Math.ceil((r.dropOffTime.getTime() - r.pickUpTime.getTime()) / 86400000));

  // Extra calendar days added by extensions.
  const extensionDays = (r) => r.extensions.reduce((sum, e) => sum + (e.extraDays || 0), 0);

  res.json(
    buildPageResponse({
      content: content.map((r) => ({
        id: r.id,
        contractNo: r.contractNo,
        status: r.status,
        pickUpTime: r.pickUpTime,
        dropOffTime: r.dropOffTime,
        pickUpLocation: r.pickUpLocation,
        dropOffLocation: r.dropOffLocation,
        branchCode: r.car?.branch?.code || null,
        totalPrice: r.totalPrice,
        collected: r.ledgerEntries.reduce((s, e) => s + e.amount, 0),
        dayCount: dayCount(r),
        extensionDays: extensionDays(r),
        plate: r.car?.licensePlate || null,
        vehicle: r.car ? `${r.car.brand} ${r.car.model}` : "",
        customerName:
          r.corporate?.title || r.user.companyTitle || `${r.user.firstName} ${r.user.lastName}`.trim(),
      })),
      totalElements,
      page,
      size,
      sortField,
    })
  );
});

// Compact contract list for one customer — feeds the "attribute this collection
// to a contract" picker on the Finans/Cari tahsilat form. Matches either the
// primary customer or the reference customer (corporate bookings can be paid
// by either).
const getContractsByUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const contracts = await prisma.contract.findMany({
    where: { OR: [{ userId }, { referenceUserId: userId }] },
    orderBy: { pickUpTime: "desc" },
    take: 100,
    select: {
      id: true,
      contractNo: true,
      status: true,
      pickUpTime: true,
      dropOffTime: true,
      returnedAt: true,
      totalPrice: true,
      car: { select: { brand: true, model: true, licensePlate: true } },
    },
  });
  res.json(
    contracts.map((c) => ({
      id: c.id,
      contractNo: c.contractNo,
      status: c.status,
      pickUpTime: c.pickUpTime,
      dropOffTime: c.dropOffTime,
      returnedAt: c.returnedAt,
      totalPrice: c.totalPrice,
      vehicle: c.car ? `${c.car.brand} ${c.car.model}`.trim() : null,
      plate: c.car?.licensePlate || null,
    }))
  );
});

// Full rental history for one vehicle — every contract ever opened against
// it, open or closed, newest first. Shown on the vehicle detail page.
// Includes contracts this vehicle was swapped out of mid-rental (it appears as
// previousCarId of a vehicle change); those rows carry `swappedOut` with the
// stretch the vehicle covered. History only: the contract still belongs to its
// current car for availability, earnings and km.
const getContractsByVehicle = asyncHandler(async (req, res) => {
  const { vehicleId } = req.params;
  const contracts = await prisma.contract.findMany({
    where: {
      OR: [{ carId: vehicleId }, { vehicleChanges: { some: { previousCarId: vehicleId } } }],
    },
    orderBy: { pickUpTime: "desc" },
    select: {
      id: true,
      carId: true,
      contractNo: true,
      status: true,
      pickUpTime: true,
      dropOffTime: true,
      returnedAt: true,
      totalPrice: true,
      user: { select: { firstName: true, lastName: true, companyTitle: true } },
      corporate: { select: { title: true } },
      vehicleChanges: {
        select: { changeDate: true, previousCarId: true, newCarId: true, newCarLabel: true },
      },
    },
  });
  res.json(
    contracts.map((c) => ({
      id: c.id,
      contractNo: c.contractNo,
      status: c.status,
      pickUpTime: c.pickUpTime,
      dropOffTime: c.dropOffTime,
      returnedAt: c.returnedAt,
      totalPrice: c.totalPrice,
      // Still on this car now (false = it was swapped to another car).
      current: c.carId === vehicleId,
      swappedOut: swappedOutPeriods(c, c.vehicleChanges, vehicleId),
      customerName:
        c.corporate?.title ||
        c.user?.companyTitle ||
        `${c.user?.firstName || ""} ${c.user?.lastName || ""}`.trim() ||
        null,
    }))
  );
});

// Admin-created contract: minimal draft, admin fills in the rest on the detail
// page. Optionally started from a reservation (`reservationId`).
const createContract = asyncHandler(async (req, res) => {
  const { carId, userId, pickUpTime, dropOffTime, pickUpLocation, dropOffLocation, reservationId } = req.body;

  if (!carId || !userId) throw new HttpError(400, "carId and userId are required.");

  const parsedPickUp = parseFrontendDateTime(pickUpTime);
  const parsedDropOff = parseFrontendDateTime(dropOffTime);
  if (!parsedPickUp || !parsedDropOff || parsedDropOff <= parsedPickUp) {
    throw new HttpError(400, "Invalid pick-up/drop-off time range.");
  }

  const [car, user] = await Promise.all([
    prisma.vehicle.findUnique({ where: { id: carId }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
  ]);
  if (!car) throw new HttpError(404, "Vehicle not found.");
  if (!user) throw new HttpError(404, "Customer not found.");

  // Default rental terms come from the admin Settings page (Setting singleton);
  // the create form mirrors the same values, and the admin can still adjust or
  // switch to unlimited on the detail page.
  const s = await readSettings();

  const contract = await createContractWithNo({
    carId,
    userId,
    pickUpLocation: pickUpLocation || "",
    dropOffLocation: dropOffLocation || pickUpLocation || "",
    pickUpTime: parsedPickUp,
    dropOffTime: parsedDropOff,
    totalPrice: 0,
    status: "CREATED",
    unlimitedKm: false,
    dailyKmLimit: s.defaultDailyKmLimit ?? 300,
    monthlyKmLimit: s.defaultMonthlyKmLimit ?? null,
    kmOverageFee: s.defaultKmOverageFee ?? null,
    fuelFeePerEighth: s.defaultFuelFeePerEighth ?? null,
    deposit: s.defaultDeposit ?? null,
    reservationId: reservationId || null,
  });
  res.status(201).json({ id: contract.id });
});

// Vehicles free for [pickUpTime, dropOffTime): no overlapping open contract or
// pending/confirmed reservation, and not out of service. A returned (DONE)
// contract no longer holds its car. Feeds the contract + reservation vehicle
// pickers.
const getAvailableCarsAdmin = asyncHandler(async (req, res) => {
  const { pickUpTime, dropOffTime, excludeContractId, excludeReservationId } = req.query;
  const pickUp = parseFrontendDateTime(pickUpTime);
  const dropOff = parseFrontendDateTime(dropOffTime);
  if (!pickUp || !dropOff || dropOff <= pickUp) {
    throw new HttpError(400, "Invalid pick-up/drop-off time range.");
  }

  const busy = await getBusyVehicleIds(pickUp, dropOff, {
    excludeContractId,
    excludeReservationId,
  });

  const [cars, modelImages] = await Promise.all([
    prisma.vehicle.findMany({
      where: { outOfService: false, soldAt: null, passiveAt: null },
      orderBy: [{ brand: "asc" }, { model: "asc" }],
      include: { images: { orderBy: { createdAt: "asc" } }, branch: true },
    }),
    loadModelImageMap(),
  ]);

  res.json(
    cars.filter((car) => !busy.has(car.id)).map((car) => serializeVehicle(car, modelImages))
  );
});

const deleteContract = asyncHandler(async (req, res) => {
  const contract = await prisma.contract.findUnique({
    where: { id: req.params.id },
    include: {
      photos: { select: { pathname: true } },
      invoices: { select: { pdfPathname: true } },
      signatures: { select: { signaturePathname: true, documentPathname: true } },
    },
  });
  if (!contract) throw new HttpError(404, "Contract not found.");

  // LedgerEntry.contract is SetNull, so a bare delete would leave the contract's
  // auto RENTAL debit and PAYMENT credits behind as orphan rows that still weigh
  // on the customer's cari balance. Clear them together with the contract.
  await prisma.$transaction([
    prisma.ledgerEntry.deleteMany({ where: { contractId: contract.id } }),
    prisma.contract.delete({ where: { id: contract.id } }),
  ]);
  const paths = [
    ...contract.photos.map((photo) => photo.pathname),
    ...contract.invoices.map((invoice) => invoice.pdfPathname),
    ...contract.signatures.flatMap((sig) => [sig.signaturePathname, sig.documentPathname]),
  ].filter(Boolean);
  await Promise.all(paths.map((pathname) => deletePrivateFile(pathname).catch(() => {})));
  res.json({ message: "Contract deleted." });
});

// Lifecycle actions from the contract detail bar: "Araç Teslim Al" closes the
// contract (DONE), "Kontratı İptal Et" voids it (CANCELLED — frees the vehicle,
// drops out of customer balance), "Geri Aç" reopens it (CREATED, see below).
const setContractStatus = (status) =>
  asyncHandler(async (req, res) => {
    const existing = await prisma.contract.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new HttpError(404, "Contract not found.");

    // Status change + its ledger effect move together — a cancel must never
    // leave the RENTAL debit behind, a reopen-to-CREATED must never miss it.
    const contract = await prisma.$transaction(async (tx) => {
      const updated = await tx.contract.update({
        where: { id: existing.id },
        data: { status },
      });
      if (status === "CANCELLED") await voidContractLedger(updated.id, tx);
      else await syncContractDebit(updated, tx);
      return updated;
    });

    res.json({ id: contract.id, status: contract.status });
  });

// "Geri Aç" -> CREATED. Reopening undoes the hand-back: the auto-generated
// km-overage / missing-fuel charges from that return are removed and the
// contract's cached financials + ledger fall back to the pre-return figures.
// Manually added return charges (tolls, damage, cleaning…) are kept. The
// recorded return km/fuel is cleared so a later return starts clean. Also
// re-mirrors payments in case the contract was CANCELLED (which had dropped
// every auto ledger row).
const reopenContract = asyncHandler(async (req, res) => {
  const existing = await prisma.contract.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new HttpError(404, "Contract not found.");

  const contract = await prisma.$transaction(async (tx) => {
    await tx.contract.update({
      where: { id: existing.id },
      data: { status: "CREATED", returnKm: null, returnFuelEighths: null, returnedAt: null },
    });
    // Undo only the km/fuel overage lines the return flow posted — HGS and
    // hand-added charges survive a reopen.
    await tx.contractReturnCharge.deleteMany({
      where: { contractId: existing.id, source: "RETURN" },
    });
    return recomputeContractFinancials(existing.id, tx);
  });

  await restoreContractLedger(contract);

  res.json({ id: contract.id, status: contract.status });
});

// Sanitise the return-modal's charge lines: known category, non-negative amount,
// positive integer quantity. Zero-amount lines are dropped.
const sanitizeReturnCharges = (raw) => {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c) => c && RETURN_CHARGE_CATEGORIES.includes(c.category))
    .map((c) => ({
      category: c.category,
      description: c.description ? String(c.description).slice(0, 500) : null,
      amount: round2(Math.max(0, num(c.amount) || 0)),
      quantity: Math.max(1, Math.round(num(c.quantity) || 1)),
      autoGenerated: true,
      source: "RETURN",
    }))
    .filter((c) => c.amount > 0);
};

// The closing write of "Araç Teslim Al", shared with the Saha app's own return
// (field.controller.returnFieldContract), which prices its charges server-side.
const applyContractReturn = (existing, { returnKm, returnFuelEighths, returnedAt, isEarlyReturn, charges }) =>
  prisma.$transaction(async (tx) => {
    // Update first — takes a row lock so a duplicate/concurrent return blocks
    // until this one commits, then replays the replace cleanly.
    await tx.contract.update({
      where: { id: existing.id },
      data: {
        status: "DONE",
        returnKm,
        returnFuelEighths,
        returnedAt,
        ...(isEarlyReturn ? { dropOffTime: returnedAt } : {}),
      },
    });
    // Replace only this flow's own rows — manual + HGS charges are left alone.
    await tx.contractReturnCharge.deleteMany({
      where: { contractId: existing.id, source: "RETURN" },
    });
    if (charges.length) {
      await tx.contractReturnCharge.createMany({
        data: charges.map((c) => ({ ...c, contractId: existing.id })),
      });
    }
    await recomputeContractFinancials(existing.id, tx);
    // The vehicle's own record should reflect its latest known odometer/fuel
    // once it's handed back — the next contract's pick-up fields prefill
    // straight from this (contracts/details/page.jsx `selectedCar.currentKm`).
    // Always runs now: returnKm/returnFuelEighths are required above.
    await tx.vehicle.update({
      where: { id: existing.carId },
      data: { currentKm: returnKm, currentFuelEighths: returnFuelEighths },
    });
    // GPS takip: the dashboard km typed at hand-back recalibrates the device km.
    await noteManualKm(tx, existing.carId, returnKm);
  });

// "Araç Teslim Al" -> DONE. Body: { returnKm?, returnFuelEighths?,
// charges?: [{category, description, amount, quantity}] }. Records the hand-back
// odometer/fuel, replaces this flow's own auto-generated return charges with the
// operator-confirmed set, recomputes the contract financials + ledger, and
// closes the contract — all atomically. Never touches KABİS: a rental still
// filed but not released doesn't block the close, and closing never releases
// it either — that's a deliberate, separate action only via KbsSection's own
// release button (see contracts.controller.js's kbsReleasedAt handling), so
// a filed-but-unreleased contract just keeps showing on
// getKbsReleasePendingContracts until someone releases it on purpose.
const returnContract = asyncHandler(async (req, res) => {
  const existing = await prisma.contract.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new HttpError(404, "Contract not found.");
  if (existing.status === "CANCELLED") {
    throw new HttpError(409, "İptal edilmiş kontrat teslim alınamaz.");
  }

  const returnKm = num(req.body?.returnKm);
  const returnFuelEighths = num(req.body?.returnFuelEighths);
  // Mandatory: this is the only moment the vehicle's own currentKm/
  // currentFuelEighths get refreshed (see the write-back below), which the
  // *next* contract's pick-up fields prefill from — skipping it here would
  // silently leave the car's record stale forever.
  if (returnKm == null || returnFuelEighths == null) {
    throw new HttpError(
      400,
      "Kontratı kapatmak için dönüş km ve yakıt seviyesi girilmelidir.",
      "RETURN_DATA_REQUIRED"
    );
  }
  if (existing.pickUpKm != null && returnKm < existing.pickUpKm) {
    throw new HttpError(400, "Dönüş km alış km'sinden küçük olamaz.", "RETURN_KM_BELOW_PICKUP");
  }
  if (returnFuelEighths < 0 || returnFuelEighths > 8) {
    throw new HttpError(400, "Yakıt göstergesi 0-8 aralığında olmalıdır.");
  }
  // The operator picks the actual hand-back moment (defaults to "now" on the
  // modal, but stays editable for a return processed after the fact) — this
  // is what the HGS period and every other "kiralanan gün sayısı" downstream
  // of returnedAt reads, so a silent server-side `new Date()` here used to
  // make that day count drift from when the car actually came back.
  const returnedAt = req.body?.returnedAt ? parseFrontendDateTime(req.body.returnedAt) : new Date();
  if (!returnedAt) throw new HttpError(400, "Teslim tarihi geçersiz.");
  if (returnedAt < existing.pickUpTime) {
    throw new HttpError(400, "Teslim tarihi alış tarihinden önce olamaz.");
  }
  const charges = sanitizeReturnCharges(req.body?.charges);

  // Early return only: the operator may hand the car back before the
  // contracted drop-off date (frontend warns and re-confirms before ever
  // sending this) — dropOffTime syncs to the actual hand-back moment, and
  // (no extension row is created) recomputeContractFinancials then simply
  // re-prices the base rental off that shorter, real window — the customer
  // is billed for the days actually used, not the originally reserved span.
  // A LATE return is deliberately NOT synced here — that's the operator's
  // own call via the Uzatma tab (a real, priced extension), not an
  // automatic side effect of closing the contract.
  // Compared at day precision, not exact timestamp — a return processed a
  // few minutes off the scheduled time (the normal case) shouldn't trigger
  // this; only an actually earlier calendar date should.
  const isoDay = (d) => d.toISOString().slice(0, 10);
  const isEarlyReturn = isoDay(returnedAt) < isoDay(existing.dropOffTime);

  await applyContractReturn(existing, { returnKm, returnFuelEighths, returnedAt, isEarlyReturn, charges });

  res.json({ id: existing.id, status: "DONE" });
});

const cancelContract = setContractStatus("CANCELLED");

// Admin dashboard "Returns"/"Departures" tables: contracts due by the end of
// a day window from now. No lower bound on purpose — a car that was due
// back three days ago and never came in is still due, and should keep
// showing (now visibly overdue — see ScheduleTable's row--overdue class)
// instead of quietly falling out of every window once its date passes.
// Always excludes CANCELLED; optionally excludes DONE too (a genuinely
// completed return is the only thing that should ever drop off this list).
//
// Returns has a status transition to key off (CREATED -> DONE), but pickup
// doesn't — a contract stays CREATED for its whole active rental, so
// "departures" additionally drops any contract that already has a PICKUP
// ContractPhoto: that's the mobile staff app's own signal that the hand-over
// was actually done, same spirit as excludeCompleted for returns (the only
// caller of type=departures today is the mobile Saha app's Çıkışlar list).
const getAdminSchedule = asyncHandler(async (req, res) => {
  const { type = "returns", window = "7", excludeCompleted, branchId } = req.query;
  const dateField = type === "departures" ? "pickUpTime" : "dropOffTime";
  const { to } = resolveWindow(window);

  const contracts = await prisma.contract.findMany({
    where: {
      [dateField]: { lte: to },
      status: excludeCompleted === "true" ? { notIn: ["CANCELLED", "DONE"] } : { not: "CANCELLED" },
      ...(type === "departures" && excludeCompleted === "true"
        ? { photos: { none: { stage: "PICKUP" } } }
        : {}),
      ...(branchId ? { car: { branchId } } : {}),
    },
    orderBy: { [dateField]: "asc" },
    include: { car: { include: { branch: true } }, user: true },
  });

  res.json(contracts.map(serializeScheduleRow));
});

// Admin dashboard alert bar: contracts whose HGS/OGS toll check is pending —
//   - closed (DONE) contracts whose derived hgsStatus never reached "CHECKED"
//     (the queried ranges don't span the whole (now-final) rental window).
//   - still-open contracts (not cancelled) whose check coverage has gone
//     stale: the farthest day their logged ranges reach is more than
//     HGS_STALE_DAYS behind today. A long-running rental doesn't wait for
//     its return to get flagged — but unlike the invoice panel (any gap
//     flags it immediately), HGS/OGS toll postings lag by days-to-weeks, so
//     a fresh gap is expected noise and only a genuinely stale one (more
//     than 31 days) is worth surfacing.
// Oldest-stale first so the longest-outstanding ones sit at the top.
const HGS_STALE_DAYS = 31;
const getHgsPendingContracts = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const branchWhere = branchId ? { car: { branchId } } : {};
  const rowInclude = { car: { include: { branch: true } }, user: true };

  const [closedPending, openContracts] = await Promise.all([
    prisma.contract.findMany({
      where: {
        status: "DONE",
        OR: [{ hgsStatus: null }, { hgsStatus: { not: "CHECKED" } }],
        ...branchWhere,
      },
      include: rowInclude,
    }),
    prisma.contract.findMany({
      where: { status: "CREATED", ...branchWhere },
      include: { ...rowInclude, hgsChecks: { select: { rangeFrom: true, rangeTo: true } } },
    }),
  ]);

  const today = new Date();
  const openPending = openContracts.filter((c) => {
    const reach = hgsCoverageReach(c.hgsChecks, c.pickUpTime);
    const sinceDay = reach || c.pickUpTime.toISOString().slice(0, 10);
    const gapDays = Math.floor((today - new Date(`${sinceDay}T00:00:00.000Z`)) / 86400000);
    return gapDays > HGS_STALE_DAYS;
  });

  const rows = [...closedPending, ...openPending].sort(
    (a, b) => new Date(a.returnedAt || a.pickUpTime) - new Date(b.returnedAt || b.pickUpTime)
  );

  res.json(rows.map(serializeHgsPendingRow));
});

// Contracts missing an invoice that covers the days actually rented:
//   - closed (DONE) contracts with zero Invoice rows at all, same as before.
//   - still-open MONTHLY contracts (not cancelled) whose logged invoice
//     periods don't reach today yet, or stop today although the rental was
//     extended past it (see openInvoiceDueDay) — a long-running corporate
//     rental used to hide from this panel entirely until it was finally
//     returned, which could be months away. DAILY contracts are invoiced once
//     at return, so an open one isn't "missing" an invoice yet — that's
//     exactly the first bullet's job once it closes.
// Coverage is the same union-of-ranges test the HGS panel runs against its
// check log, run here against Invoice.periodFrom/periodTo instead.
const getInvoicePendingContracts = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const branchWhere = branchId ? { car: { branchId } } : {};
  const rowInclude = { car: { include: { branch: true } }, user: true };

  const [closedContracts, openMonthly] = await Promise.all([
    // Fetch ALL DONE contracts with their invoices so we can check coverage
    prisma.contract.findMany({
      where: { status: "DONE", ...branchWhere },
      include: { ...rowInclude, invoices: { select: { periodFrom: true, periodTo: true } } },
    }),
    prisma.contract.findMany({
      where: { status: { notIn: ["CANCELLED", "DONE"] }, rentalType: "MONTHLY", ...branchWhere },
      include: { ...rowInclude, invoices: { select: { periodFrom: true, periodTo: true } } },
    }),
  ]);

  const today = wallDayStart();

  // A closed contract is pending if:
  //   (a) it has zero invoices, OR
  //   (b) its dated invoices don't fully cover pickUpTime → returnedAt/dropOffTime
  const closedPending = closedContracts.filter((c) => {
    if (c.invoices.length === 0) return true; // no invoice at all
    // periodFrom/periodTo are optional on Invoice (an ad-hoc one may carry
    // neither) — drop those before the coverage check, since isoDay(null)
    // resolves to the epoch rather than "no claim" and would otherwise poison
    // the whole union with a bogus 1970 interval that breaks the real ones.
    const dated = c.invoices.filter((i) => i.periodFrom && i.periodTo);
    if (dated.length === 0) return false; // only ad-hoc invoices — assume intentional
    const end = c.returnedAt || c.dropOffTime;
    return !hgsRangesCoverPeriod(
      dated.map((i) => ({ rangeFrom: i.periodFrom, rangeTo: i.periodTo })),
      c.pickUpTime,
      end
    );
  });

  const openPending = openMonthly.filter((c) => {
    // periodFrom/periodTo are optional on Invoice (an ad-hoc one may carry
    // neither) — drop those before the coverage check, since isoDay(null)
    // resolves to the epoch rather than "no claim" and would otherwise poison
    // the whole union with a bogus 1970 interval that breaks the real ones.
    const dated = c.invoices.filter((i) => i.periodFrom && i.periodTo);
    return !hgsRangesCoverPeriod(
      dated.map((i) => ({ rangeFrom: i.periodFrom, rangeTo: i.periodTo })),
      c.pickUpTime,
      openInvoiceDueDay(c.dropOffTime, today)
    );
  });

  const rows = [...closedPending, ...openPending].sort(
    (a, b) => new Date(a.returnedAt || a.pickUpTime) - new Date(b.returnedAt || b.pickUpTime)
  );

  res.json(rows.map(serializeInvoicePendingRow));
});

// Contracts never reported to KABİS (Kimlik Bildirme Sistemi) — open or
// already closed, but not cancelled (a cancelled rental never happened, so
// there's nothing to report). Filing is meant to happen around pickup, so
// this surfaces both states rather than gating on status: "DONE" like the
// HGS/invoice panels — oldest pick-up first, the longest-outstanding ones.
const getKbsPendingContracts = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const contracts = await prisma.contract.findMany({
    where: {
      status: { not: "CANCELLED" },
      kbsNotifiedAt: null,
      ...(branchId ? { car: { branchId } } : {}),
    },
    orderBy: [{ pickUpTime: "asc" }],
    include: { car: { include: { branch: true } }, user: true },
  });

  res.json(contracts.map(serializeKbsPendingRow));
});

// Contracts closed (DONE) while still filed in KABİS and never released —
// closing no longer requires the release (see returnContract), so this is
// now the only place that surfaces them for someone to go release later.
// Oldest-closed first, the longest-outstanding ones.
const getKbsReleasePendingContracts = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const contracts = await prisma.contract.findMany({
    where: {
      status: "DONE",
      kbsNotifiedAt: { not: null },
      kbsReleasedAt: null,
      ...(branchId ? { car: { branchId } } : {}),
    },
    orderBy: [{ returnedAt: "asc" }, { dropOffTime: "asc" }],
    include: { car: { include: { branch: true } }, user: true },
  });

  res.json(contracts.map(serializeKbsReleasePendingRow));
});

// Vehicle swaps whose KABİS follow-up is still open: the previous car's
// record not released and/or the new car not filed (kbs.js kbsSwapPending).
// Only on contracts that were filed in KABİS at all (an unfiled one already
// shows under getKbsPendingContracts) and not cancelled. Oldest swap first.
const getKbsSwapPendingChanges = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const changes = await prisma.contractVehicleChange.findMany({
    where: {
      OR: [{ kbsOldReleasedAt: null }, { kbsNewNotifiedAt: null }],
      contract: {
        status: { not: "CANCELLED" },
        kbsNotifiedAt: { not: null },
        ...(branchId ? { car: { branchId } } : {}),
      },
    },
    orderBy: { changeDate: "asc" },
    include: { contract: { include: { user: true } } },
  });

  res.json(
    changes.map((change) => ({
      id: change.id,
      contractId: change.contractId,
      contractNo: change.contract.contractNo,
      status: change.contract.status,
      user: change.contract.user
        ? {
            firstName: change.contract.user.firstName,
            lastName: change.contract.user.lastName,
            companyTitle: change.contract.user.companyTitle,
          }
        : null,
      changeDate: change.changeDate,
      previousCarLabel: change.previousCarLabel,
      newCarLabel: change.newCarLabel,
      pending: kbsSwapPending(change),
    }))
  );
});

// Contracts whose printed contract hasn't been marked signed yet — open or
// already closed, but not cancelled. Same rationale as the KABİS pending
// panel: signing is meant to happen around pickup, so an open contract
// missing it is the more urgent case, not just closed ones.
const getSignPendingContracts = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const contracts = await prisma.contract.findMany({
    where: {
      status: { not: "CANCELLED" },
      signedAt: null,
      ...(branchId ? { car: { branchId } } : {}),
    },
    orderBy: [{ pickUpTime: "asc" }],
    include: { car: { include: { branch: true } }, user: true },
  });

  res.json(contracts.map(serializeSignPendingRow));
});

module.exports = {
  getContractsByPage,
  getContractsByUser,
  getContractsByVehicle,
  createContract,
  getAvailableCarsAdmin,
  deleteContract,
  getAdminSchedule,
  getHgsPendingContracts,
  getInvoicePendingContracts,
  getKbsPendingContracts,
  getKbsReleasePendingContracts,
  getKbsSwapPendingChanges,
  getSignPendingContracts,
  returnContract,
  applyContractReturn,
  cancelContract,
  reopenContract,
};
