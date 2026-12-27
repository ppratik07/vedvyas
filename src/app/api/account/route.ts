import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { isEmailConfigured } from "@/lib/email";
import { allow } from "@/lib/rate-limit";
import { readJson, tooManyRequests } from "@/lib/request";
import { clearSession, getSessionAccountId } from "@/lib/session";

export async function GET() {
  try {
    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    const [account] = await db.select().from(accounts).where(eq(accounts.id, accountId));
    return NextResponse.json({
      name: account.name,
      email: account.email,
      emailVerified: Boolean(account.emailVerifiedAt),
      emailAvailable: isEmailConfigured(),
    });
  } catch (err) {
    console.error("[account GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// Deleting the account also deletes its progress (foreign key cascade)
export async function DELETE(req: NextRequest) {
  try {
    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    if (!(await allow("delete-account", accountId, 5, 900))) return tooManyRequests();

    const body = await readJson(req);
    const password = typeof body?.password === "string" ? body.password : "";
    const [account] = await db.select().from(accounts).where(eq(accounts.id, accountId));
    if (!password || !(await bcrypt.compare(password, account.password))) {
      return NextResponse.json({ error: "Password is incorrect" }, { status: 403 });
    }

    await db.delete(accounts).where(eq(accounts.id, accountId));
    await clearSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[account DELETE]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
