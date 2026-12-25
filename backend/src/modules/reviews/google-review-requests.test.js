const test = require("node:test");
const assert = require("node:assert/strict");
const { summarizeGoogleReviewCandidates } = require("./google-review-requests");

const day = (d) => new Date(Date.UTC(2026, 10, d, 12));
const user = (id, overrides = {}) => ({
  id,
  firstName: "AYŞE",
  lastName: "YILMAZ",
  companyTitle: null,
  phoneNumber: "05073503135",
  roles: ["Customer"],
  googleReviewRequestedAt: null,
  contracts: [{ returnedAt: day(1), dropOffTime: day(1) }],
  ...overrides,
});

test("lists customers who were not asked yet, latest return first", () => {
  const { pending, requested } = summarizeGoogleReviewCandidates([
    user("old", { contracts: [{ returnedAt: day(2), dropOffTime: day(2) }] }),
    user("new", { contracts: [{ returnedAt: day(10), dropOffTime: day(9) }] }),
  ]);
  assert.deepEqual(pending.map((r) => r.id), ["new", "old"]);
  assert.equal(requested.length, 0);
});

test("uses the latest of several returns and counts the rentals", () => {
  const { pending } = summarizeGoogleReviewCandidates([
    user("u", {
      contracts: [
        { returnedAt: day(3), dropOffTime: day(3) },
        { returnedAt: null, dropOffTime: day(8) },
        { returnedAt: day(5), dropOffTime: day(5) },
      ],
    }),
  ]);
  assert.equal(pending[0].rentals, 3);
  assert.deepEqual(pending[0].lastReturnedAt, day(8));
});

test("moves asked customers to the requested list, most recently asked first", () => {
  const { pending, requested } = summarizeGoogleReviewCandidates([
    user("a", { googleReviewRequestedAt: day(14) }),
    user("b", { googleReviewRequestedAt: day(16) }),
    user("c"),
  ]);
  assert.deepEqual(pending.map((r) => r.id), ["c"]);
  assert.deepEqual(requested.map((r) => r.id), ["b", "a"]);
});

test("leaves out staff accounts and customers without a returned rental", () => {
  const { pending } = summarizeGoogleReviewCandidates([
    user("staff", { roles: ["Customer", "Administrator"] }),
    user("none", { contracts: [] }),
    user("ok"),
  ]);
  assert.deepEqual(pending.map((r) => r.id), ["ok"]);
});

test("shows the company title for corporate customers", () => {
  const { pending } = summarizeGoogleReviewCandidates([
    user("corp", { companyTitle: "ABC LOJİSTİK A.Ş.", firstName: "MEHMET", lastName: "KAYA" }),
  ]);
  assert.equal(pending[0].name, "ABC LOJİSTİK A.Ş.");
  assert.equal(pending[0].firstName, "MEHMET");
});

test("flags the business's own number in any format, and numbers several customers share", () => {
  const { pending, requested } = summarizeGoogleReviewCandidates([
    user("own", { phoneNumber: "(507) 350-3135" }),
    user("own2", { phoneNumber: "+90 552 961 50 50" }),
    user("s1", { phoneNumber: "0532 000 00 01" }),
    user("s2", { phoneNumber: "+905320000001", googleReviewRequestedAt: day(16) }),
    user("ok", { phoneNumber: "05320000002" }),
    user("none1", { phoneNumber: "" }),
    user("none2", { phoneNumber: null }),
  ]);
  const issues = Object.fromEntries([...pending, ...requested].map((r) => [r.id, r.phoneIssue]));
  assert.deepEqual(issues, {
    own: "own", own2: "own", s1: "shared", s2: "shared", ok: null, none1: null, none2: null,
  });
  assert.equal(requested[0].phoneCount, 2);
});
