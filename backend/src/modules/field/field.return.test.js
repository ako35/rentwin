// Rentwin Saha: the Staff role and the field return (POST /field/contracts/:id/return/auth).
// Run: node --test src/modules/field/field.return.test.js
//
// Prisma and the shared close (applyContractReturn) are stubbed through
// require.cache, so the handler's own rules and pricing are exercised for real.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

let stored = null;
const fakePrisma = {
  contract: { findUnique: async () => (stored ? { ...stored } : null) },
};
const applied = [];
const fakeAdmin = { applyContractReturn: async (contract, data) => applied.push({ contract, data }) };

const inject = (rel, exports) => {
  const p = path.resolve(__dirname, rel);
  require.cache[p] = { id: p, filename: p, loaded: true, exports };
};
inject("../../lib/prisma.js", fakePrisma);
inject("../contracts/contracts.admin.controller.js", fakeAdmin);

const { returnFieldContract, fieldReturnCharges } = require("./field.controller");
const requireStaff = require("../../middleware/require-staff");
const requireAdmin = require("../../middleware/require-admin");

const DAY = 86400000;
const baseContract = (overrides = {}) => ({
  id: "c1",
  carId: "car1",
  status: "CREATED",
  rentalType: "DAILY",
  pickUpTime: new Date(Date.now() - 3 * DAY),
  dropOffTime: new Date(Date.now() - 1000), // due back already: not an early return
  pickUpKm: 10000,
  pickUpFuelEighths: 8,
  dailyKmLimit: 100,
  unlimitedKm: false,
  kmOverageFee: 5,
  fuelFeePerEighth: 200,
  ...overrides,
});

const call = (handler, req) =>
  new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        resolve({ status: this.statusCode, body });
      },
    };
    handler({ params: { id: "c1" }, query: {}, ...req }, res, (err) => (err ? reject(err) : resolve(undefined)));
  });

const middleware = (mw, roles) => {
  let passed = false;
  let status = null;
  mw({ user: { roles } }, { status: (s) => ({ json: () => (status = s) }) }, () => (passed = true));
  return passed ? "next" : status;
};

test("Staff passes requireStaff but never requireAdmin", () => {
  assert.equal(middleware(requireStaff, ["Staff"]), "next");
  assert.equal(middleware(requireStaff, ["Administrator"]), "next");
  assert.equal(middleware(requireStaff, ["Customer"]), 403);
  assert.equal(middleware(requireAdmin, ["Staff"]), 403);
});

test("charges: km overage and missing fuel are priced from the contract", () => {
  // 3 days x 100 km = 300 allowed; 450 used -> 150 excess x 5 = 750; 3/8 missing x 200 = 600
  const { summary, charges } = fieldReturnCharges(baseContract(), 10450, 5);
  assert.equal(summary.allowedKm, 300);
  assert.equal(summary.excessKm, 150);
  assert.equal(summary.kmCharge, 750);
  assert.equal(summary.fuelCharge, 600);
  assert.equal(summary.total, 1350);
  assert.deepEqual(
    charges.map((c) => [c.category, c.amount, c.source]),
    [
      ["KM_EXCESS", 750, "RETURN"],
      ["FUEL", 600, "RETURN"],
    ]
  );
});

test("charges: unlimited km and a full tank cost nothing", () => {
  const { summary, charges } = fieldReturnCharges(baseContract({ unlimitedKm: true }), 20000, 8);
  assert.equal(summary.total, 0);
  assert.equal(charges.length, 0);
});

test("preview returns the summary without closing", async () => {
  stored = baseContract();
  applied.length = 0;
  const { body } = await call(returnFieldContract, { body: { km: 10450, fuelEighths: 5, preview: true } });
  assert.equal(body.preview, true);
  assert.equal(body.total, 1350);
  assert.equal(applied.length, 0);
});

test("return closes through applyContractReturn with server-priced charges", async () => {
  stored = baseContract();
  applied.length = 0;
  // A client-sent amount is ignored: only km/fuel come from the crew.
  const { body } = await call(returnFieldContract, {
    body: { km: 10450, fuelEighths: 5, charges: [{ category: "FUEL", amount: 1 }] },
  });
  assert.equal(body.status, "DONE");
  assert.equal(applied.length, 1);
  assert.equal(applied[0].data.returnKm, 10450);
  assert.equal(applied[0].data.isEarlyReturn, false);
  assert.deepEqual(
    applied[0].data.charges.map((c) => c.amount),
    [750, 600]
  );
});

test("early return needs confirmEarly", async () => {
  stored = baseContract({ dropOffTime: new Date(Date.now() + 3 * DAY) });
  applied.length = 0;
  await assert.rejects(call(returnFieldContract, { body: { km: 10100, fuelEighths: 8 } }), {
    code: "EARLY_RETURN_CONFIRM",
  });
  const { body } = await call(returnFieldContract, { body: { km: 10100, fuelEighths: 8, confirmEarly: true } });
  assert.equal(body.isEarlyReturn, true);
  assert.equal(applied.length, 1);
});

test("refuses closed contracts, missing pick-up readings and km below pick-up", async () => {
  stored = baseContract({ status: "DONE" });
  await assert.rejects(call(returnFieldContract, { body: { km: 10100, fuelEighths: 8 } }), { code: "CONTRACT_CLOSED" });
  stored = baseContract({ pickUpKm: null });
  await assert.rejects(call(returnFieldContract, { body: { km: 10100, fuelEighths: 8 } }), {
    code: "PICKUP_READINGS_MISSING",
  });
  stored = baseContract();
  await assert.rejects(call(returnFieldContract, { body: { km: 9000, fuelEighths: 8 } }), {
    code: "RETURN_KM_BELOW_PICKUP",
  });
  await assert.rejects(call(returnFieldContract, { body: { km: 10100, fuelEighths: 9 } }), { code: "INVALID_FUEL" });
});
