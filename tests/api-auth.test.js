import test from "node:test";
import assert from "node:assert/strict";
import { bearerToken, createSessionVerifier, createRequireSession } from "../api-auth.js";

function fakeRes() {
  return { code: 0, body: null, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
}
const quiet = { warn() {} };

test("bearerToken reads only a Bearer header", () => {
  assert.equal(bearerToken("Bearer abc.def"), "abc.def");
  assert.equal(bearerToken("bearer  xyz"), "xyz");
  assert.equal(bearerToken("Basic abc"), "");
  assert.equal(bearerToken(undefined), "");
});

test("verifier asks Supabase once per token and caches the answer", async () => {
  let calls = 0;
  const verify = createSessionVerifier({
    url: "https://x.supabase.co/", key: "k",
    fetchImpl: async (url, init) => {
      calls++;
      assert.equal(url, "https://x.supabase.co/auth/v1/user");
      assert.equal(init.headers.apikey, "k");
      return init.headers.Authorization === "Bearer good"
        ? { ok: true, status: 200, json: async () => ({ id: "u1" }) }
        : { ok: false, status: 401, json: async () => ({}) };
    }
  });
  assert.deepEqual(await verify("good"), { id: "u1" });
  assert.deepEqual(await verify("good"), { id: "u1" });
  assert.equal(await verify("bad"), null);
  assert.equal(await verify(""), null);
  assert.equal(calls, 2);
});

test("verifier throws when Supabase is down", async () => {
  const verify = createSessionVerifier({ fetchImpl: async () => ({ ok: false, status: 503 }) });
  await assert.rejects(() => verify("t"));
});

test("middleware refuses without a session, passes with one, and can be turned off", async () => {
  const verify = async token => (token === "good" ? { id: "u1" } : null);
  const mw = createRequireSession({ env: {}, verify, log: quiet });

  let res = fakeRes(); let passed = false;
  await mw({ method: "POST", path: "/chat", headers: {} }, res, () => { passed = true; });
  assert.equal(passed, false); assert.equal(res.code, 401); assert.equal(res.body.code, "auth_required");

  const req = { method: "POST", path: "/chat", headers: { authorization: "Bearer good" } };
  res = fakeRes();
  await mw(req, res, () => { passed = true; });
  assert.equal(passed, true); assert.equal(req.userId, "u1");

  passed = false;
  await createRequireSession({ env: { API_AUTH: "off" }, verify, log: quiet })({ method: "POST", path: "/chat", headers: {} }, fakeRes(), () => { passed = true; });
  assert.equal(passed, true);
});

test("middleware answers 503 when the account check fails", async () => {
  const mw = createRequireSession({ env: {}, verify: async () => { throw new Error("down"); }, log: quiet });
  const res = fakeRes();
  await mw({ method: "POST", path: "/chat", headers: { authorization: "Bearer t" } }, res, () => {});
  assert.equal(res.code, 503);
});
