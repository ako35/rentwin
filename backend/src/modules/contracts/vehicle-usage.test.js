const test = require("node:test");
const assert = require("node:assert/strict");
const { plateFromLabel, contractCarSegments, swappedOutPeriods } = require("./vehicle-usage");

const d = (s) => new Date(`2026-${s}T10:00:00Z`);
const base = { carId: "C", pickUpTime: d("01-01"), dropOffTime: d("03-01"), returnedAt: null };
const change = (prev, next, date, plate) => ({
  previousCarId: prev,
  newCarId: next,
  changeDate: d(date),
  newCarLabel: `Fiat Egea — ${plate}`,
});

test("plate is read from the change label", () => {
  assert.equal(plateFromLabel("Fiat Egea — 35 ABC 123"), "35 ABC 123");
  assert.equal(plateFromLabel("raw-id"), "raw-id");
  assert.equal(plateFromLabel(null), null);
});

test("a contract without swaps is one stretch for its car", () => {
  const segs = contractCarSegments({ ...base, carId: "A" }, []);
  assert.deepEqual(segs, [{ carId: "A", from: d("01-01"), to: d("03-01"), change: null }]);
  assert.deepEqual(swappedOutPeriods({ ...base, carId: "A" }, [], "A"), []);
});

test("first car covers pick-up to swap; middle car covers swap to swap", () => {
  // A → B on 01-10, B → C on 02-01 (out of order on purpose).
  const changes = [change("B", "C", "02-01", "35 CCC 3"), change("A", "B", "01-10", "35 BBB 2")];
  assert.deepEqual(swappedOutPeriods(base, changes, "A"), [
    { from: d("01-01"), to: d("01-10"), newCarId: "B", newCarPlate: "35 BBB 2" },
  ]);
  assert.deepEqual(swappedOutPeriods(base, changes, "B"), [
    { from: d("01-10"), to: d("02-01"), newCarId: "C", newCarPlate: "35 CCC 3" },
  ]);
  // The current car never left the contract.
  assert.deepEqual(swappedOutPeriods(base, changes, "C"), []);
  const segs = contractCarSegments({ ...base, returnedAt: d("02-20") }, changes);
  assert.deepEqual(segs.at(-1), { carId: "C", from: d("02-01"), to: d("02-20"), change: null });
});

test("a car swapped out and back in has both its stretches", () => {
  const changes = [change("A", "B", "01-10", "35 BBB 2"), change("B", "A", "01-20", "35 AAA 1")];
  const contract = { ...base, carId: "A" };
  assert.deepEqual(swappedOutPeriods(contract, changes, "A"), [
    { from: d("01-01"), to: d("01-10"), newCarId: "B", newCarPlate: "35 BBB 2" },
  ]);
  assert.equal(contractCarSegments(contract, changes).filter((s) => s.carId === "A").length, 2);
});
