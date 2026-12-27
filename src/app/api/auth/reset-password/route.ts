import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";
import { clearSession } from "@/lib/session";
import { tokenId, verifyToken } from "@/lib/tokens";

const invalid = () => NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });

export async function POST(req: NextRequest) {
  try {
    if (!(await allow("reset-ip", clientIp(req), 10, 3600))) return tooManyRequests();

    const body = await readJson(req);
    const token = typeof body?.token === "string" ? body.token : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (password.length < 8 || Buffer.byteLength(password) > 72) return NextResponse.json({ error: "Password must be 8 to 72 characters" }, { status: 400 });

    const id = tokenId(token);
    if (!id) return invalid();
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    if (!account || !verifyToken("reset", token, account.password)) return invalid();

    // Raising session_version signs out every device; receiving the email also proves ownership
    const updated = await db
      .update(accounts)
      .set({
        password: await bcrypt.hash(password, 12),
        sessionVersion: sql`${accounts.sessionVersion} + 1`,
        emailVerifiedAt: account.emailVerifiedAt ?? new Date(),
      })
      .where(and(eq(accounts.id, id), eq(accounts.password, account.password)))
      .returning({ id: accounts.id });
    if (!updated.length) return invalid();

    await clearSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[reset-password]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
