const test = require("node:test");
const assert = require("node:assert/strict");
const { hgsRangesCoverPeriod, openInvoiceDueDay } = require("./contract-fields");

const at = (day, time = "00:00") => new Date(`${day}T${time}:00Z`);
const PICK_UP = at("2026-10-28", "10:44");
const invoiced = [
  { rangeFrom: at("2026-10-28"), rangeTo: at("2026-11-28") },
  { rangeFrom: at("2026-11-28"), rangeTo: at("2026-12-28") },
];
// The rule for a still-open monthly contract; its drop-off plays no part.
const pending = (invoices, today) =>
  !hgsRangesCoverPeriod(invoices, PICK_UP, openInvoiceDueDay(at(today)));

test("the contract is listed on the day its invoiced period ends", () => {
  assert.equal(pending(invoiced, "2026-12-27"), false);
  assert.equal(pending(invoiced, "2026-12-28"), true);
  assert.equal(pending(invoiced, "2026-12-29"), true);
});

test("the new month's invoice clears it until that month ends", () => {
  const withNext = [...invoiced, { rangeFrom: at("2026-12-28"), rangeTo: at("2027-01-28") }];
  assert.equal(pending(withNext, "2026-12-28"), false);
  assert.equal(pending(withNext, "2027-01-27"), false);
  assert.equal(pending(withNext, "2027-01-28"), true);
});

test("a contract without any invoice is listed from its first day", () => {
  assert.equal(pending([], "2026-10-28"), true);
});

test("the due day rolls over month and year ends", () => {
  assert.equal(openInvoiceDueDay(at("2026-12-31")), "2027-01-01");
  assert.equal(openInvoiceDueDay(at("2027-02-28")), "2027-03-01");
});
