// Digital signatures: session-token isolation and the save rules.
// Run: node --test src/modules/contract-signatures/contract-signatures.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";

const state = { contract: null, signatures: [], uploads: [] };
const fakePrisma = {
  contract: {
    findUnique: async () => (state.contract ? { ...state.contract } : null),
    updateMany: async ({ where, data }) => {
      if (state.contract && state.contract.id === where.id && state.contract.signedAt === null) {
        Object.assign(state.contract, data);
        return { count: 1 };
      }
      return { count: 0 };
    },
  },
  contractSignature: {
    create: async ({ data }) => {
      const row = { id: `s${state.signatures.length + 1}`, createdAt: new Date(), ...data };
      state.signatures.push(row);
      return row;
    },
    findMany: async () => [...state.signatures],
  },
  $transaction: async (fn) => fn(fakePrisma),
};
const fakeStorage = {
  uploadPrivateFile: async (file, prefix) => {
    state.uploads.push(prefix);
    return { pathname: `${prefix}/${state.uploads.length}` };
  },
  getPrivateDownloadUrl: async (p) => `https://signed.example/${p}`,
};
const inject = (rel, exports) => {
  const p = path.resolve(__dirname, rel);
  require.cache[p] = { id: p, filename: p, loaded: true, exports };
};
inject("../../lib/prisma.js", fakePrisma);
inject("../../lib/storage.js", fakeStorage);

const {
  signSessionToken,
  readSessionToken,
  saveSignedDocument,
  printContract,
} = require("./contract-signatures.controller");
const { signToken, verifyToken } = require("../../lib/jwt");

const staff = { id: "u1", firstName: "Ali", lastName: "Saha", passwordHash: "h" };
const reqWithToken = (token) => ({ get: (h) => (h === "x-sign-token" ? token : undefined) });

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
    handler({ params: {}, query: {}, ...req }, res, (err) => (err ? reject(err) : resolve(undefined)));
  });

const png = { mimetype: "image/png", size: 2000, buffer: Buffer.from("x") };
const jpg = { mimetype: "image/jpeg", size: 200000, buffer: Buffer.from("y") };
const session = { cid: "c1", uid: "u1", by: "Ali S." };

test("a sign-session token is not a login token, and the other way round", () => {
  const signTok = signSessionToken({ contractId: "c1", user: staff });
  assert.throws(() => verifyToken(signTok)); // authenticate.js would reject it
  assert.equal(readSessionToken(reqWithToken(signTok)).cid, "c1");
  assert.throws(() => readSessionToken(reqWithToken(signToken(staff))), { code: "SIGN_SESSION_EXPIRED" });
  assert.throws(() => readSessionToken(reqWithToken(undefined)), { code: "SIGN_SESSION_MISSING" });
});

test("first signature marks the contract signed; a later one keeps that date", async () => {
  state.contract = { id: "c1", status: "CREATED", signedAt: null };
  state.signatures = [];
  const first = await call(saveSignedDocument, {
    signSession: session,
    body: { docType: "ek1", signerName: "Ayşe Müşteri" },
    files: { signature: [png], document: [jpg] },
  });
  assert.equal(first.status, 201);
  assert.ok(state.contract.signedAt instanceof Date);
  assert.equal(state.contract.signedBy, "Dijital imza (Ali S.)");
  const firstDate = state.contract.signedAt;

  await call(saveSignedDocument, {
    signSession: session,
    body: { docType: "sozlesme", signerName: "Ayşe Müşteri" },
    files: { signature: [png], document: [jpg] },
  });
  assert.equal(state.contract.signedAt, firstDate);
  assert.equal(state.signatures.length, 2);
  assert.ok(state.uploads.every((p) => p === "contracts/c1/signatures"));
});

test("rejects bad input and cancelled contracts", async () => {
  state.contract = { id: "c1", status: "CREATED", signedAt: null };
  const base = { signSession: session, files: { signature: [png], document: [jpg] } };
  await assert.rejects(call(saveSignedDocument, { ...base, body: { docType: "x", signerName: "Ayşe M" } }), {
    code: "INVALID_DOC_TYPE",
  });
  await assert.rejects(call(saveSignedDocument, { ...base, body: { docType: "ek1", signerName: " " } }), {
    code: "SIGNER_NAME_REQUIRED",
  });
  await assert.rejects(
    call(saveSignedDocument, {
      ...base,
      body: { docType: "ek1", signerName: "Ayşe M" },
      files: { signature: [jpg], document: [jpg] },
    }),
    { code: "INVALID_SIGNATURE" }
  );
  state.contract.status = "CANCELLED";
  await assert.rejects(call(saveSignedDocument, { ...base, body: { docType: "ek1", signerName: "Ayşe M" } }), {
    code: "CONTRACT_CANCELLED",
  });
});

test("the signing page never gets office notes or finance", () => {
  const out = printContract({
    id: "c1",
    adminNote: "iç not",
    collected: 500,
    invoices: [{}],
    user: { firstName: "A", lastName: "B", notes: "gizli", passwordHash: "h", nationalId: "1" },
    car: { brand: "Fiat", notes: "gizli", currentKm: 5 },
  });
  assert.equal(out.adminNote, undefined);
  assert.equal(out.collected, undefined);
  assert.equal(out.invoices, undefined);
  assert.equal(out.customer.notes, undefined);
  assert.equal(out.customer.passwordHash, undefined);
  assert.equal(out.car.notes, undefined);
  assert.equal(out.car.currentKm, undefined);
});
