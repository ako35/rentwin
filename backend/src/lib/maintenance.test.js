const test = require("node:test");
const assert = require("node:assert/strict");
const { nextServiceKm } = require("./maintenance");

test("first service is due at the periodic interval", () => {
  assert.equal(nextServiceKm({ maintenanceIntervalKm: 15000 }, []), 15000);
  assert.equal(nextServiceKm({ maintenanceIntervalKm: null }, []), null);
});

test("later services follow the latest record that planned one", () => {
  const rows = [
    { date: "2025-01-01", nextOdometer: 30000 },
    { date: "2026-01-01", nextOdometer: 45000 },
    { date: "2026-06-01", nextOdometer: null },
  ];
  assert.equal(nextServiceKm({ maintenanceIntervalKm: 15000 }, rows), 45000);
  assert.equal(nextServiceKm({ maintenanceIntervalKm: 15000 }, [rows[2]]), null);
});
