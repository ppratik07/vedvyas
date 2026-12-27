import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

// Signed, HttpOnly session cookie. The value is "<accountId>.<expiry>.<signature>".
export const SESSION_COOKIE = "vedvyas_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function sign(payload: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters");
  }
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSession(accountId: string): Promise<void> {
  const payload = `${accountId}.${Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS}`;
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Returns the signed-in account ID, or null if the cookie is missing, forged or expired. */
export async function getSessionAccountId(): Promise<string | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  const [accountId, expires, signature, ...rest] = value.split(".");
  if (!accountId || !expires || !signature || rest.length) return null;

  const expected = Buffer.from(sign(`${accountId}.${expires}`));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  if (!(Number(expires) > Date.now() / 1000)) return null;
  return accountId;
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
