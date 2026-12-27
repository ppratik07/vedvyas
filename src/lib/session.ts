import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { createToken, tokenId, verifyToken } from "@/lib/tokens";

// Signed, HttpOnly session cookie. It is bound to the account's session_version,
// so raising that number signs out every device.
export const SESSION_COOKIE = "vedvyas_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function createSession(accountId: string, version: number): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, createToken("session", accountId, MAX_AGE_SECONDS, String(version)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Returns the signed-in account ID, or null if the session is missing, forged, expired or revoked. */
export async function getSessionAccountId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const id = token && tokenId(token);
  if (!token || !id) return null;
  const [account] = await db.select({ version: accounts.sessionVersion }).from(accounts).where(eq(accounts.id, id));
  return account && verifyToken("session", token, String(account.version)) ? id : null;
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
