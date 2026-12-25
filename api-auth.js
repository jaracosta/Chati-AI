// Every /api/* route spends AI credits (OpenRouter, OpenAI, ElevenLabs,
// fal), so it only answers people signed in to a Chati-AI account: the
// browser sends its Supabase session token and the server checks it with
// Supabase Auth before running the route.

import crypto from "node:crypto";

// Public project values (the browser app ships the same ones); override with
// SUPABASE_URL / SUPABASE_ANON_KEY.
const DEFAULT_SUPABASE_URL = "https://pqnebvtbxwpizhzvrisu.supabase.co";
const DEFAULT_SUPABASE_KEY = "sb_publishable_Ywt13f_gR40wYhFANM76-A_RFc4BkHS";

// A checked token is trusted for this long, so a chat does not call
// Supabase on every message.
const CACHE_MS = 5 * 60 * 1000;
const CACHE_MAX = 2000;
const CHECK_TIMEOUT_MS = 6000;

export function bearerToken(header) {
  const match = /^Bearer\s+(\S+)$/i.exec(String(header || "").trim());
  return match ? match[1] : "";
}

export function createSessionVerifier({
  url = DEFAULT_SUPABASE_URL,
  key = DEFAULT_SUPABASE_KEY,
  fetchImpl = globalThis.fetch,
  now = () => Date.now(),
  cacheMs = CACHE_MS
} = {}) {
  const cache = new Map();
  const endpoint = String(url).replace(/\/+$/, "") + "/auth/v1/user";

  // Returns { id } for a valid session, null for an invalid one; throws when
  // Supabase can't be reached.
  return async function verify(token) {
    if (!token) return null;
    const cacheKey = crypto.createHash("sha256").update(token).digest("hex");
    const hit = cache.get(cacheKey);
    if (hit && hit.expires > now()) return hit.user;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
    let response;
    try {
      response = await fetchImpl(endpoint, {
        headers: { apikey: key, Authorization: `Bearer ${token}` },
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    let user = null;
    if (response.ok) {
      const data = await response.json().catch(() => null);
      if (data?.id) user = { id: String(data.id) };
    } else if (response.status >= 500) {
      throw new Error(`Supabase Auth answered ${response.status}`);
    }

    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
    // Rejections are cached briefly too, so a bad token can't hammer Supabase.
    cache.set(cacheKey, { user, expires: now() + (user ? cacheMs : 30000) });
    return user;
  };
}

// Express middleware for /api/*. API_AUTH=off turns the check off (local
// development and tests).
export function createRequireSession({ env = process.env, verify, log = console } = {}) {
  const enabled = String(env.API_AUTH || "").toLowerCase() !== "off";
  const check = verify || createSessionVerifier({
    url: env.SUPABASE_URL || DEFAULT_SUPABASE_URL,
    key: env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_KEY
  });

  return async function requireSession(req, res, next) {
    if (!enabled || req.method === "OPTIONS") return next();
    let user;
    try {
      user = await check(bearerToken(req.headers.authorization));
    } catch (error) {
      log.warn(`⚠️ Account check unavailable on ${req.path}: ${error?.message || error}`);
      return res.status(503).json({ error: "Couldn't check your account right now. Please try again.", code: "auth_unavailable" });
    }
    if (!user) {
      log.warn(`⚠️ Refused ${req.path}: not signed in`);
      return res.status(401).json({ error: "Sign in to your Chati-AI account to use this.", code: "auth_required" });
    }
    req.userId = user.id;
    next();
  };
}
