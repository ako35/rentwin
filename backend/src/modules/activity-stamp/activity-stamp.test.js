const test = require("node:test");
const assert = require("node:assert");
const { createActivityStamp } = require("./activity-stamp");

const setup = () => {
  const store = new Map();
  let t = 1000;
  const stamp = createActivityStamp({
    write: async (k, v) => store.set(k, v),
    read: async (k) => store.get(k) || "",
    verify: (token) => {
      if (token !== "good") throw new Error("bad");
    },
    now: () => (t += 60000),
  });
  const version = async () => {
    let body;
    const res = { set: () => res, json: (b) => (body = b), status: () => res };
    await stamp.get({}, res);
    return body.v;
  };
  const send = (method, path, token) =>
    new Promise((done) =>
      stamp.mark({ method, path, headers: token ? { authorization: `Bearer ${token}` } : {} }, {}, done)
    );
  return { version, send, store };
};

test("signed-in changes and public forms move the version", async () => {
  const { version, send } = setup();
  const first = await version();
  await send("PUT", "/contracts/admin/1/auth", "good");
  const second = await version();
  assert.notStrictEqual(second, first);
  await send("POST", "/contactmessage/visitors");
  assert.notStrictEqual(await version(), second);
});

test("reads, bad tokens and unrelated paths write nothing", async () => {
  const { send, store } = setup();
  await send("GET", "/contracts/admin/auth", "good");
  await send("PUT", "/contracts/admin/1/auth", "bad");
  await send("DELETE", "/contracts/admin/1/auth");
  await send("POST", "/session/renew", "good");
  assert.strictEqual(store.size, 0);
});

test("a storage failure never blocks the request", async () => {
  const stamp = createActivityStamp({
    write: async () => {
      throw new Error("down");
    },
    read: async () => "",
    verify: () => true,
  });
  await new Promise((done) =>
    stamp.mark({ method: "POST", path: "/contracts/x", headers: { authorization: "Bearer a" } }, {}, done)
  );
});
