// The odometer reading at which a vehicle's next periodic service is due.
// Once a Periyodik record exists, the latest one with a planned "next km" rules.
// A vehicle with no Periyodik record yet is waiting for its first service,
// which is due at its periodic interval.
const nextServiceKm = (vehicle, periodicRecords = []) => {
  if (!periodicRecords.length) return vehicle.maintenanceIntervalKm || null;
  let latest = null;
  for (const row of periodicRecords) {
    if (row.nextOdometer == null) continue;
    if (!latest || new Date(row.date) > new Date(latest.date)) latest = row;
  }
  return latest ? latest.nextOdometer : null;
};

module.exports = { nextServiceKm };
