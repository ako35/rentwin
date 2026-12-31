const dayjs = require("dayjs");
const prisma = require("../../lib/prisma");
const asyncHandler = require("../../middleware/async-handler");
const { getRentedVehicleIds } = require("./vehicles.shared");
const { wallDayStart } = require("../../lib/dates");
const { nextServiceKm } = require("../../lib/maintenance");
const { readSettings } = require("../settings/settings.controller");

// Vehicles due for maintenance/inspection within this many days count toward
// the dashboard's "Bakım"/"Muayene" alert badges.
const DUE_SOON_DAYS = 30;

const isDueSoon = (date) => {
  if (!date) return false;
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + DUE_SOON_DAYS);
  return new Date(date) <= threshold;
};

const getFleetStats = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const vehicles = await prisma.vehicle.findMany({
    where: { soldAt: null, ...(branchId ? { branchId } : {}) },
    select: {
      id: true,
      outOfService: true,
      passiveAt: true,
      nextMaintenanceDate: true,
      nextInspectionDate: true,
      trackMaintenance: true,
      trackInspection: true,
    },
  });

  const outOfService = vehicles.filter((v) => v.outOfService).length;
  // outOfService wins if a car somehow carries both flags — same precedence
  // getVehicleStatus uses for the single-vehicle badge.
  const passive = vehicles.filter((v) => !v.outOfService && v.passiveAt).length;
  // A passive vehicle isn't part of the countable fleet at all (not just
  // "unavailable right now") — excluded from `total` and everything derived
  // from it below, the same way a sold vehicle already is via soldAt:null.
  const countable = vehicles.filter((v) => v.outOfService || !v.passiveAt);
  const inServiceIds = countable.filter((v) => !v.outOfService).map((v) => v.id);
  const rentedIds = await getRentedVehicleIds(inServiceIds);

  const total = countable.length;
  const rented = rentedIds.size;
  const available = total - outOfService - rented;
  const rate = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);
  // A passive vehicle is temporarily pulled from the fleet by an admin
  // decision — its legal-deadline nags should stop too while it's parked,
  // the same way it already drops out of the rented/available tiles above.
  const maintenanceDue = vehicles.filter(
    (v) => !v.passiveAt && v.trackMaintenance !== false && isDueSoon(v.nextMaintenanceDate)
  ).length;
  const inspectionDue = vehicles.filter(
    (v) => !v.passiveAt && v.trackInspection !== false && isDueSoon(v.nextInspectionDate)
  ).length;

  res.json({
    total,
    rented,
    available,
    outOfService,
    passive,
    occupancyRate: rate(rented),
    outOfServiceRate: rate(outOfService),
    maintenanceDue,
    inspectionDue,
  });
});

// Sigorta/Kasko/MTV/Muayene are hard legal deadlines with a fixed due date.
// Each is independently overridable from Ayarlar > Uyarı Süreleri — this is
// only the fallback when an operator hasn't set one.
const DEFAULT_EXPIRY_WINDOW_DAYS = 15;
// Bakım has no "due date" of its own — a periodic (Periyodik) service plan is
// tracked by odometer reading only, so "due soon" is purely km-based: within
// this many km of the last Periyodik record's planned next-service odometer.
const DEFAULT_MAINTENANCE_WINDOW_KM = 1000;

const thresholdInDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const getExpiryAlerts = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  // passiveAt: a vehicle an admin temporarily pulled from the fleet stops
  // nagging for Sigorta/Kasko/MTV/Muayene/Bakım here — reactivating it
  // (clearing passiveAt) brings it straight back into this same live query,
  // so whatever was already due simply reappears on its own.
  const vehicleWhere = { soldAt: null, passiveAt: null, ...(branchId ? { branchId } : {}) };
  const now = new Date();
  const settings = await readSettings();
  const windowDaysFor = {
    inspection: settings.alertWindowInspectionDays ?? DEFAULT_EXPIRY_WINDOW_DAYS,
    insurance: settings.alertWindowInsuranceDays ?? DEFAULT_EXPIRY_WINDOW_DAYS,
    kasko: settings.alertWindowKaskoDays ?? DEFAULT_EXPIRY_WINDOW_DAYS,
    tax: settings.alertWindowTaxDays ?? DEFAULT_EXPIRY_WINDOW_DAYS,
  };
  const thresholds = {
    inspection: thresholdInDays(windowDaysFor.inspection),
    insurance: thresholdInDays(windowDaysFor.insurance),
    kasko: thresholdInDays(windowDaysFor.kasko),
    tax: thresholdInDays(windowDaysFor.tax),
  };
  const maintenanceThresholdKm = settings.alertWindowMaintenanceKm ?? DEFAULT_MAINTENANCE_WINDOW_KM;

  const carSelect = { select: { id: true, licensePlate: true, brand: true, model: true } };

  // Insurance/inspection/tax are fetched unfiltered (every row, not just ones
  // with a set/unpaid date) so the same query can tell "expiring soon" apart
  // from "no record was ever entered" for that vehicle.
  const [allVehicles, insurances, inspections, taxes, maintenances, appointments] = await Promise.all([
    prisma.vehicle.findMany({
      where: vehicleWhere,
      select: {
        id: true,
        licensePlate: true,
        brand: true,
        model: true,
        trackInsurance: true,
        trackKasko: true,
        trackTax: true,
        trackInspection: true,
        trackMaintenance: true,
        currentKm: true,
        maintenanceIntervalKm: true,
      },
    }),
    prisma.vehicleInsurance.findMany({
      where: { vehicle: vehicleWhere },
      select: { vehicleId: true, type: true, endDate: true, vehicle: carSelect },
    }),
    prisma.vehicleInspection.findMany({
      where: { vehicle: vehicleWhere },
      select: { vehicleId: true, expiryDate: true, vehicle: carSelect },
    }),
    prisma.vehicleTax.findMany({
      where: { vehicle: vehicleWhere },
      select: { vehicleId: true, dueDate: true, paidDate: true, vehicle: carSelect },
    }),
    // Only Periyodik (scheduled) service plans count toward "Bakım due soon" —
    // a Tamir/Lastik/Diğer row's nextOdometer (if one was ever entered) isn't
    // a service plan the dashboard should be nagging about.
    prisma.vehicleMaintenance.findMany({
      where: { vehicle: vehicleWhere, type: "Periodic" },
      select: {
        vehicleId: true,
        date: true,
        nextOdometer: true,
      },
    }),
    // A booked muayene (not yet past) takes the car off the "Muayene" list;
    // it is followed under "Muayene randevuları" from then on.
    prisma.vehicleInspectionAppointment.findMany({
      where: { vehicle: vehicleWhere, type: "Periodic", status: "SCHEDULED", appointmentAt: { gte: wallDayStart(0) } },
      select: { vehicleId: true },
    }),
  ]);

  const toItem = (car, date) => ({
    vehicleId: car.id,
    plate: car.licensePlate,
    name: [car.brand, car.model].filter(Boolean).join(" "),
    date,
    daysLeft: Math.ceil((new Date(date).getTime() - now.getTime()) / 86400000),
    missing: false,
  });

  const missingItem = (car) => ({
    vehicleId: car.id,
    plate: car.licensePlate,
    name: [car.brand, car.model].filter(Boolean).join(" "),
    date: null,
    daysLeft: null,
    missing: true,
  });

  // A vehicle with zero records of a type at all never shows up in that
  // type's rows, so it needs its own pass over the full fleet per category.
  // A vehicle whose tracking is switched off for this category never counts
  // as "missing" either — that's exactly what turning tracking off means.
  const missingItemsFor = (haveIds, trackField) =>
    allVehicles.filter((v) => v[trackField] !== false && !haveIds.has(v.id)).map(missingItem);

  // Keep only the most recent record per vehicle (a renewal pushes the date out);
  // alert when that latest date still falls inside the window / is overdue.
  const latestPerVehicle = (rows, dateKey, keyFn = (r) => r.vehicleId) => {
    const map = new Map();
    for (const row of rows) {
      const key = keyFn(row);
      const current = map.get(key);
      if (!current || new Date(row[dateKey]) > new Date(current[dateKey])) map.set(key, row);
    }
    return [...map.values()];
  };

  const insuranceLatest = latestPerVehicle(
    insurances,
    "endDate",
    (r) => `${r.vehicleId}|${r.type}`
  );

  const categories = { insurance: [], kasko: [], tax: [], inspection: [], maintenance: [] };
  const vehicleById = new Map(allVehicles.map((v) => [v.id, v]));

  for (const row of insuranceLatest) {
    const bucket = row.type === "Kasko" ? "kasko" : "insurance";
    const trackField = bucket === "kasko" ? "trackKasko" : "trackInsurance";
    if (vehicleById.get(row.vehicleId)?.[trackField] === false) continue;
    if (new Date(row.endDate) <= thresholds[bucket]) {
      categories[bucket].push(toItem(row.vehicle, row.endDate));
    }
  }
  categories.insurance.push(
    ...missingItemsFor(new Set(insurances.filter((r) => r.type === "Traffic").map((r) => r.vehicleId)), "trackInsurance")
  );
  categories.kasko.push(
    ...missingItemsFor(new Set(insurances.filter((r) => r.type === "Kasko").map((r) => r.vehicleId)), "trackKasko")
  );

  const inspectionsWithDate = inspections.filter((r) => r.expiryDate);
  for (const row of latestPerVehicle(inspectionsWithDate, "expiryDate")) {
    if (vehicleById.get(row.vehicleId)?.trackInspection === false) continue;
    if (new Date(row.expiryDate) <= thresholds.inspection) {
      categories.inspection.push(toItem(row.vehicle, row.expiryDate));
    }
  }
  categories.inspection.push(...missingItemsFor(new Set(inspections.map((r) => r.vehicleId)), "trackInspection"));
  const booked = new Set(appointments.map((r) => r.vehicleId));
  categories.inspection = categories.inspection.filter((item) => !booked.has(item.vehicleId));

  // Purely km-based: how far the current odometer is from the next periodic
  // service (the interval itself until the first service is recorded).
  for (const v of allVehicles) {
    if (v.trackMaintenance === false || v.currentKm == null) continue;
    const km = nextServiceKm(v, maintenances.filter((r) => r.vehicleId === v.id));
    if (km == null || km - v.currentKm > maintenanceThresholdKm) continue;
    categories.maintenance.push({
      vehicleId: v.id,
      plate: v.licensePlate,
      name: [v.brand, v.model].filter(Boolean).join(" "),
      km,
      kmLeft: km - v.currentKm,
      missing: false,
    });
  }

  // MTV: earliest unpaid instalment still due within the window, one row per vehicle.
  const unpaidTaxes = taxes.filter((r) => r.paidDate == null && r.dueDate);
  const taxByVehicle = new Map();
  for (const row of unpaidTaxes) {
    if (vehicleById.get(row.vehicleId)?.trackTax === false) continue;
    if (new Date(row.dueDate) > thresholds.tax) continue;
    const current = taxByVehicle.get(row.vehicleId);
    if (!current || new Date(row.dueDate) < new Date(current.dueDate)) taxByVehicle.set(row.vehicleId, row);
  }
  for (const row of taxByVehicle.values()) {
    categories.tax.push(toItem(row.vehicle, row.dueDate));
  }
  categories.tax.push(...missingItemsFor(new Set(taxes.map((r) => r.vehicleId)), "trackTax"));

  // Missing-record rows have no date to sort by — surface them ahead of the
  // merely-expiring-soon ones (having nothing on file is the worse state).
  // Maintenance rows may only have a km-based signal (no nextDate); days and km
  // aren't directly comparable, but falling back to km keeps those rows ordered
  // sensibly among themselves instead of colliding at the end of the list.
  const sortKey = (item) => (item.daysLeft ?? item.kmLeft ?? Infinity);
  Object.values(categories).forEach((list) =>
    list.sort((a, b) => (a.missing !== b.missing ? (a.missing ? -1 : 1) : sortKey(a) - sortKey(b)))
  );

  res.json({
    windowDays: {
      insurance: windowDaysFor.insurance,
      kasko: windowDaysFor.kasko,
      tax: windowDaysFor.tax,
      inspection: windowDaysFor.inspection,
    },
    windowKm: {
      maintenance: maintenanceThresholdKm,
    },
    categories,
  });
});

// Two lightweight lists (dashboard "Kirada"/"Müsait" tiles drill into this):
// every in-service, unsold vehicle split into rented (with its active
// contract's drop-off + renter) and available (with its nearest upcoming
// reservation, if any). Out-of-service and passive vehicles appear in
// neither — same split getFleetStats already counts by, so the two screens
// agree.
const custName = (u) => (u?.companyTitle || `${u?.firstName || ""} ${u?.lastName || ""}`.trim() || null);

const getFleetStatusBoard = asyncHandler(async (req, res) => {
  const { branchId } = req.query;
  const vehicles = await prisma.vehicle.findMany({
    where: { soldAt: null, outOfService: false, passiveAt: null, ...(branchId ? { branchId } : {}) },
    select: {
      id: true,
      licensePlate: true,
      brand: true,
      model: true,
      transmission: true,
      fuelType: true,
      branch: { select: { code: true, name: true } },
    },
    orderBy: { licensePlate: "asc" },
  });

  const rentedIds = await getRentedVehicleIds(vehicles.map((v) => v.id));
  const rentedVehicles = vehicles.filter((v) => rentedIds.has(v.id));
  const availableVehicles = vehicles.filter((v) => !rentedIds.has(v.id));

  // The one active contract per rented vehicle — same window getRentedVehicleIds
  // itself matched against (pickUpTime through the end of *today*, not just
  // "now" — a contract starting later today already counts as rented), so
  // this is guaranteed to find exactly it. Using a narrower `new Date()` cutoff
  // here used to miss those same-day-not-yet-started contracts, leaving the
  // row's drop-off/customer blank even though the tile correctly counted the
  // car as rented.
  const activeContracts = rentedVehicles.length
    ? await prisma.contract.findMany({
        where: {
          carId: { in: rentedVehicles.map((v) => v.id) },
          status: { notIn: ["CANCELLED", "DONE"] },
          pickUpTime: { lte: dayjs().endOf("day").toDate() },
        },
        select: {
          id: true,
          carId: true,
          dropOffTime: true,
          user: { select: { firstName: true, lastName: true, companyTitle: true } },
        },
        orderBy: { pickUpTime: "desc" },
      })
    : [];
  const contractByCarId = new Map();
  for (const c of activeContracts) {
    if (!contractByCarId.has(c.carId)) contractByCarId.set(c.carId, c);
  }

  const rented = rentedVehicles.map((v) => {
    const c = contractByCarId.get(v.id);
    return {
      id: v.id,
      licensePlate: v.licensePlate,
      brand: v.brand,
      model: v.model,
      transmission: v.transmission,
      fuelType: v.fuelType,
      branchCode: v.branch?.code || null,
      branchName: v.branch?.name || null,
      contractId: c?.id || null,
      dropOffTime: c?.dropOffTime || null,
      customerName: c ? custName(c.user) : null,
    };
  });

  // Nearest upcoming (not-yet-started) reservation per available vehicle.
  const upcoming = availableVehicles.length
    ? await prisma.reservation.findMany({
        where: {
          carId: { in: availableVehicles.map((v) => v.id) },
          status: { in: ["PENDING", "CONFIRMED"] },
          pickUpTime: { gte: new Date() },
        },
        select: { carId: true, pickUpTime: true },
        orderBy: { pickUpTime: "asc" },
      })
    : [];
  const nearestByCarId = new Map();
  for (const r of upcoming) {
    if (!nearestByCarId.has(r.carId)) nearestByCarId.set(r.carId, r.pickUpTime);
  }

  const available = availableVehicles.map((v) => ({
    id: v.id,
    licensePlate: v.licensePlate,
    brand: v.brand,
    model: v.model,
    transmission: v.transmission,
    fuelType: v.fuelType,
    branchCode: v.branch?.code || null,
    branchName: v.branch?.name || null,
    nearestReservation: nearestByCarId.get(v.id) || null,
  }));

  res.json({ rented, available });
});

module.exports = { getFleetStats, getExpiryAlerts, getFleetStatusBoard };
