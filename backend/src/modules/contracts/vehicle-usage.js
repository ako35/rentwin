// Which stretches of a contract one vehicle actually covered, read from the
// contract's mid-rental swaps (ContractVehicleChange rows). A contract that
// swapped car A for car B keeps carId = B, so without this the vehicle page of
// A would lose the contract entirely. Listing/history only: nothing here feeds
// availability, earnings or odometer logic.

// "Brand Model — PLATE" (see changeVehicle's label) → "PLATE".
const plateFromLabel = (label) => {
  if (!label) return null;
  const parts = String(label).split(" — ");
  return parts.length > 1 ? parts[parts.length - 1].trim() : String(label).trim();
};

// Ordered list of { carId, from, to, change } covering the contract: the first
// car from pick-up to the first swap, each next car from its swap to the next
// one, the last car until return (or the planned drop-off). `change` is the
// swap that ended the stretch (null for the car still on the contract).
const contractCarSegments = (contract, changes = []) => {
  const sorted = [...changes].sort((a, b) => new Date(a.changeDate) - new Date(b.changeDate));
  const end = contract.returnedAt || contract.dropOffTime || null;
  if (sorted.length === 0) {
    return [{ carId: contract.carId, from: contract.pickUpTime, to: end, change: null }];
  }
  const segments = [];
  let from = contract.pickUpTime;
  for (const change of sorted) {
    segments.push({ carId: change.previousCarId, from, to: change.changeDate, change });
    from = change.changeDate;
  }
  segments.push({ carId: contract.carId, from, to: end, change: null });
  return segments;
};

// The stretches `vehicleId` covered on this contract that ended in a swap, i.e.
// the periods it was handed back mid-rental. Empty when it never left.
const swappedOutPeriods = (contract, changes, vehicleId) =>
  contractCarSegments(contract, changes)
    .filter((s) => s.carId === vehicleId && s.change)
    .map((s) => ({
      from: s.from,
      to: s.to,
      newCarId: s.change.newCarId,
      newCarPlate: plateFromLabel(s.change.newCarLabel),
    }));

module.exports = { plateFromLabel, contractCarSegments, swappedOutPeriods };
