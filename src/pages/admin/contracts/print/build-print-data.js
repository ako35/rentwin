import moment from "moment/moment";
import { computeRentalTerm } from "../details/contract-helpers";

// Contract pick-up / drop-off are stored as wall-clock instants (the operator's
// "09.09 21:00" is persisted as 2026-09-09T21:00:00Z), and the rental-term maths
// below reads them back with moment.utc. Render every printed date the same way
// so the sözleşme shows the date that was actually entered — not a copy shifted
// into the viewer's timezone.
const fmtDate = (v) => (v ? moment.utc(v).format("DD.MM.YYYY") : "—");
const fmtDateTime = (v) => (v ? moment.utc(v).format("DD.MM.YYYY HH:mm") : "—");
const fuelLabel = (eighths) =>
  eighths === null || eighths === undefined || eighths === "" ? "—" : `${eighths}/8`;
const money = (v) =>
  v === null || v === undefined || v === ""
    ? null
    : Number(v).toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

// Flattens a contract (GET /contracts/:id/admin, or the signing page's
// GET /sign/contract) into what the printed documents read. Shared by the
// office print screen and the customer signing page (/imza), so both show
// exactly the same document.
export const buildPrintData = (c, p, tc) => {
  if (!c) return null;
  const cust = c.customer || {};
  const car = c.car || {};
  const isMonthly = c.rentalType === "MONTHLY";
  const vatRate = c.vatRate ?? 20;
  const utcDay = (v) => moment.utc(v).format("YYYY-MM-DD");
  // After a mid-contract vehicle swap the documents are the new car's
  // contract: they start at the latest swap date, not the original pick-up.
  const lastChange = (c.vehicleChanges || [])
    .map((v) => v.changeDate)
    .filter(Boolean)
    .sort((a, b) => moment(b).diff(moment(a)))[0];
  const start = lastChange || c.pickUpTime;
  // Extensions made before the swap are already part of the new car's term.
  const extensions = (c.extensions || []).filter(
    (e) => !lastChange || moment(e.previousDropOff).isAfter(moment(lastChange))
  );
  const rentalDays = Math.max(
    1,
    Math.ceil(moment(c.dropOffTime).diff(moment(start), "hours") / 24)
  );
  // Base rental window = pick-up -> drop-off before the first extension.
  const baseEnd = extensions.length
    ? extensions.map((e) => utcDay(e.previousDropOff)).sort()[0]
    : utcDay(c.dropOffTime);
  const baseTerm = computeRentalTerm({ pickUpDate: utcDay(start), dropOffDate: baseEnd });
  const fullTermObj = computeRentalTerm({
    pickUpDate: utcDay(start),
    dropOffDate: utcDay(c.dropOffTime),
  });
  const termLabel = (months, days, fallbackDays) =>
    isMonthly && (months || days)
      ? `${months} ${p("ek1.termMo")}${days ? ` ${days} ${p("ek1.termDay")}` : ""}`
      : `${fallbackDays} ${p("ek1.termDay")}`;
  // Genel Sözleşme / Ek-1 show the whole rental span.
  const fullTerm = isMonthly
    ? termLabel(fullTermObj.months, fullTermObj.days, rentalDays)
    : `${rentalDays} ${p("ek1.termDay")}`;
  // Base rental figures for the Ek-1 rent line (monthly = net + VAT + gross).
  const round2 = (n) => Math.round(n * 100) / 100;
  const baseNet = isMonthly
    ? round2(
        baseTerm.months * (c.monthlyPrice || 0) +
          baseTerm.days * round2((c.monthlyPrice || 0) / 30)
      )
    : round2((c.dailyPrice || 0) * rentalDays);
  const baseVat = isMonthly ? round2(baseNet * (vatRate / 100)) : 0;
  const baseGross = round2(baseNet + baseVat);
  const isCorp = cust.customerType === "Kurumsal";
  const customerName = isCorp
    ? cust.companyTitle || `${cust.firstName || ""} ${cust.lastName || ""}`.trim()
    : `${cust.firstName || ""} ${cust.lastName || ""}`.trim();
  return {
    contractNo: c.contractNo || "—",
    customerName: customerName || "—",
    customerType: isCorp ? p("corporate") : p("individual"),
    idNo: cust.nationalId || "—",
    taxOffice: cust.taxOffice || "",
    phone: cust.phoneNumber || "—",
    address: [cust.address, cust.district, cust.city].filter(Boolean).join(" / ") || "—",
    contactPerson: isCorp ? `${cust.firstName || ""} ${cust.lastName || ""}`.trim() : "",
    contactPersonId: isCorp ? cust.authorizedNationalId || "" : "",
    carName: `${car.brand || ""} ${car.model || ""}`.trim() || "—",
    plate: car.licensePlate || "—",
    modelYear: car.modelYear || "—",
    transmission: car.transmission ? tc(`options.transmissionTypes.${car.transmission}`) : "—",
    fuelType: car.fuelType ? tc(`options.fuelTypes.${car.fuelType}`) : "—",
    color: car.color || "—",
    chassisNo: car.chassisNo || "—",
    bodyType: car.bodyType || "BINEK",
    pickUp: fmtDateTime(start),
    dropOff: fmtDateTime(c.dropOffTime),
    pickUpLocation: c.pickUpLocation || "—",
    dropOffLocation: c.dropOffLocation || "—",
    outKm: c.pickUpKm ?? "—",
    outFuel: fuelLabel(c.pickUpFuelEighths),
    kbs: c.kbsNotifiedAt ? fmtDate(c.kbsNotifiedAt) : p("tutanak.kbsNotYet"),
    // Genel Sözleşme / Ek-1 — values pulled straight from the contract so the
    // legal clauses and the financial form always match what was agreed.
    contractDate: fmtDate(start),
    pickUpDate: fmtDate(start),
    dropOffDate: fmtDate(c.dropOffTime),
    lessorCompany: c.lessorCompany || null,
    rentalDays,
    fullTerm,
    rentalType: c.rentalType || "DAILY",
    vatRate,
    rentNet: money(baseNet),
    rentVat: isMonthly ? money(baseVat) : null,
    rentGross: money(baseGross),
    kmUnlimited: !!c.unlimitedKm,
    // Only the limit that matches the rental type is printed.
    dailyKmLimit: isMonthly ? null : c.dailyKmLimit ?? null,
    monthlyKmLimit: isMonthly ? c.monthlyKmLimit ?? null : null,
    kmOverageFee: money(c.kmOverageFee),
    fuelFeePerEighth: money(c.fuelFeePerEighth),
    deposit: money(c.deposit),
    damageDeductible: money(c.damageDeductible),
    dailyPrice: money(c.dailyPrice),
    drivers: (c.drivers || []).map((d) => ({
      name: `${d.firstName || ""} ${d.lastName || ""}`.trim() || "—",
      nationalId: d.nationalId || "—",
      phone: d.phone || "—",
    })),
  };
};
