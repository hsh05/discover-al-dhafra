import crypto from "node:crypto";

export const CODE_TTL_MS = 10 * 60 * 1000; // a code works for 10 minutes
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // signed-in for 30 days
export const MAX_ATTEMPTS = 5; // wrong guesses allowed per code (best effort, see README)

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export function normEmail(v) {
  const e = typeof v === "string" ? v.trim().toLowerCase() : "";
  return e.length <= 254 && EMAIL_RE.test(e) ? e : "";
}

function secret() {
  const s = process.env.AUTH_SECRET || "";
  if (s.length < 32) throw Object.assign(new Error("AUTH_SECRET missing or shorter than 32 characters"), { config: true });
  return s;
}

const b64u = (buf) => Buffer.from(buf).toString("base64url");
const hmac = (data) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/** Creates a 6-digit code and a token that proves it, without storing anything. */
export function issueCode(email) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const payload = b64u(JSON.stringify({ t: "otp", e: email, x: Date.now() + CODE_TTL_MS, n: b64u(crypto.randomBytes(9)) }));
  // The code is mixed into the signature, so the token alone does not reveal it.
  const token = `${payload}.${hmac(`${payload}|${code}`)}`;
  return { code, token, expiresAt: Date.now() + CODE_TTL_MS };
}

function readPayload(token) {
  if (typeof token !== "string" || token.length > 600) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try { return { payload, sig, data: JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) }; } catch { return null; }
}

// Wrong-guess counter. Serverless instances do not share memory, so this slows guessing
// but is not a hard limit. Use a shared store (e.g. Upstash Redis) for production.
const attempts = new Map();

export function checkCode(token, code) {
  const p = readPayload(token);
  if (!p || p.data.t !== "otp") return { ok: false, reason: "invalid" };
  if (Date.now() > Number(p.data.x)) return { ok: false, reason: "expired" };
  const n = p.data.n;
  if ((attempts.get(n) || 0) >= MAX_ATTEMPTS) return { ok: false, reason: "locked" };
  if (!/^\d{6}$/.test(String(code || ""))) return { ok: false, reason: "wrong" };
  if (!safeEqual(hmac(`${p.payload}|${code}`), p.sig)) {
    attempts.set(n, (attempts.get(n) || 0) + 1);
    if (attempts.size > 5000) attempts.clear();
    return { ok: false, reason: (attempts.get(n) >= MAX_ATTEMPTS) ? "locked" : "wrong" };
  }
  attempts.set(n, MAX_ATTEMPTS); // a used code cannot be used again on this instance
  return { ok: true, email: p.data.e };
}

/** A signed session the site can check later (e.g. by a future orders API). */
export function issueSession(email) {
  const payload = b64u(JSON.stringify({ t: "ses", e: email, x: Date.now() + SESSION_TTL_MS }));
  return { session: `${payload}.${hmac(payload)}`, expiresAt: Date.now() + SESSION_TTL_MS };
}

export function readSession(token) {
  const p = readPayload(token);
  if (!p || p.data.t !== "ses" || Date.now() > Number(p.data.x)) return null;
  return safeEqual(hmac(p.payload), p.sig) ? p.data.e : null;
}

export function readJson(req) {
  const b = req.body;
  if (b && typeof b === "object") return b;
  try { return JSON.parse(b || "{}"); } catch { return {}; }
}
