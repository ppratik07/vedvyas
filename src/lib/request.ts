import { NextRequest, NextResponse } from "next/server";

// Assumes a hosting proxy that sets these headers itself (e.g. Vercel).
// Without one, clients can spoof them, so keep account-wide and global limits too.
export function clientIp(req: NextRequest): string {
  return req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

/** Parses a JSON object body, or returns null if it is invalid or larger than maxBytes. */
export async function readJson(req: NextRequest, maxBytes = 10_000): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get("content-length") ?? 0) > maxBytes) return null;
  try {
    const text = await req.text();
    if (Buffer.byteLength(text) > maxBytes) return null;
    const body: unknown = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function tooManyRequests(): NextResponse {
  return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
}
