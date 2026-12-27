import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { clearSession, getSessionAccountId } from "@/lib/session";

export async function POST() {
  try {
    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    await db.update(accounts).set({ sessionVersion: sql`${accounts.sessionVersion} + 1` }).where(eq(accounts.id, accountId));
    await clearSession();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[logout-all]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
