import { cookies } from "next/headers";
import { signSessionToken, verifySessionToken } from "./crypto";

export {
  checkQuoteRateLimit,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "./crypto";

export const SESSION_COOKIE = "loka_hikmah_session";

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
