import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "loka_hikmah_session";

// shortcut: fallback secret for local dev without env vars; set LOKA_SESSION_SECRET in production
const SESSION_SECRET =
  process.env.LOKA_SESSION_SECRET || "loka-hikmah-local-editorial-secret-v1";

export function hashPassword(password: string, salt?: string): string {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, actualSalt, 32).toString("hex");
  return `${actualSalt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 32);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signSessionToken(userId: string): string {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14; // 14 hari
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid?: string;
      exp?: number;
    };
    if (!parsed.uid || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function setSessionCookie(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, signSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

// shortcut: in-memory rate limit resets on server restart; upgrade to Redis/Supabase when scaling
const quoteSubmissionLog = new Map<string, number[]>();

export function checkQuoteRateLimit(userId: string, limit = 5, windowMs = 60_000): boolean {
  const now = Date.now();
  const timestamps = (quoteSubmissionLog.get(userId) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    quoteSubmissionLog.set(userId, timestamps);
    return false;
  }
  timestamps.push(now);
  quoteSubmissionLog.set(userId, timestamps);
  return true;
}
