import crypto from "node:crypto";

// Single-owner auth: one password from ADMIN_PASSWORD, a signed expiring cookie.
export const COOKIE = "ie_session";
const TTL_MS = 1000 * 60 * 60 * 24 * 14;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters). See .env.example.");
  return s;
}

function hmac(v: string) {
  return crypto.createHmac("sha256", secret()).update(v).digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.length < 10) throw new Error("ADMIN_PASSWORD must be set (10+ characters). See .env.example.");
  // Compare hashes so length differences don't leak.
  const h = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
  return safeEqual(h(input), h(pw));
}

export function makeToken(now = Date.now()) {
  const exp = String(now + TTL_MS);
  return `${exp}.${hmac(exp)}`;
}

export function verifyToken(token: string | undefined, now = Date.now()) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < now) return false;
  return safeEqual(sig, hmac(exp));
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: TTL_MS / 1000,
};

// Tiny in-memory throttle for the login form (resets on restart; fine for one user).
const attempts = new Map<string, { n: number; until: number }>();
export function throttle(key: string, now = Date.now()) {
  const a = attempts.get(key);
  if (a && a.until > now && a.n >= 5) return false;
  const next = a && a.until > now ? { n: a.n + 1, until: a.until } : { n: 1, until: now + 15 * 60 * 1000 };
  attempts.set(key, next);
  return true;
}
