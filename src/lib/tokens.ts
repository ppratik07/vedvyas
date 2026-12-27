import { createHmac, timingSafeEqual } from "crypto";

// Stateless signed tokens: "<id>.<expiry>.<signature>". The signature also covers
// a purpose and a "binding" value, so changing that value invalidates the token.
function sign(data: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createToken(purpose: string, id: string, ttlSeconds: number, binding: string): string {
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  return `${id}.${expires}.${sign(JSON.stringify([purpose, id, expires, binding]))}`;
}

/** The ID a token claims. Untrusted until verifyToken succeeds. */
export function tokenId(token: string): string | null {
  return token.split(".")[0] || null;
}

export function verifyToken(purpose: string, token: string, binding: string): boolean {
  const [id, expires, signature, ...rest] = token.split(".");
  if (!id || !expires || !signature || rest.length) return false;
  const expected = Buffer.from(sign(JSON.stringify([purpose, id, Number(expires), binding])));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  return Number(expires) > Date.now() / 1000;
}
