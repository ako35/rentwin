const test = require("node:test");
const assert = require("node:assert/strict");
const { hgsRangesCoverPeriod, openInvoiceDueDay } = require("./contract-fields");

const at = (day, time = "00:00") => new Date(`${day}T${time}:00Z`);
const PICK_UP = at("2026-10-28", "10:44");
const invoiced = [
  { rangeFrom: at("2026-10-28"), rangeTo: at("2026-11-28") },
  { rangeFrom: at("2026-11-28"), rangeTo: at("2026-12-28") },
];
const pending = (invoices, dropOff, today) =>
  !hgsRangesCoverPeriod(invoices, PICK_UP, openInvoiceDueDay(dropOff, at(today)));

test("a contract extended on its last day owes the new month right away", () => {
  assert.equal(pending(invoiced, at("2027-01-28", "11:45"), "2026-12-28"), true);
});

test("the new month's invoice clears it", () => {
  const withNext = [...invoiced, { rangeFrom: at("2026-12-28"), rangeTo: at("2027-01-28") }];
  assert.equal(pending(withNext, at("2027-01-28", "11:45"), "2026-12-28"), false);
  assert.equal(pending(withNext, at("2027-01-28", "11:45"), "2027-01-27"), false);
});

test("a rental that ends today or tomorrow is not flagged", () => {
  assert.equal(pending(invoiced, at("2026-12-28", "11:45"), "2026-12-28"), false);
  assert.equal(pending(invoiced, at("2026-12-28", "11:45"), "2026-12-27"), false);
  // Invoice written as "28.11 – 27.12" while the car is due on the 28th.
  const dayShort = [invoiced[0], { rangeFrom: at("2026-11-28"), rangeTo: at("2026-12-27") }];
  assert.equal(pending(dayShort, at("2026-12-28", "11:45"), "2026-12-27"), false);
});

test("extending early does not flag it before the new month starts", () => {
  assert.equal(pending(invoiced, at("2027-01-28", "11:45"), "2026-12-20"), false);
});

test("an overdue rental without a new invoice is still flagged", () => {
  assert.equal(pending(invoiced, at("2026-12-28", "11:45"), "2026-12-29"), true);
  assert.equal(pending([], at("2027-01-28", "11:45"), "2026-10-28"), true);
});
