import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { isEmailConfigured } from "@/lib/email";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";
import { getSessionAccountId } from "@/lib/session";
import { tokenId, verifyToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/verification";

// POST { token } confirms an address; POST {} resends the link to the signed-in user
export async function POST(req: NextRequest) {
  try {
    if (!(await allow("verify-ip", clientIp(req), 10, 3600))) return tooManyRequests();
    const body = await readJson(req);

    if (typeof body?.token === "string") {
      const id = tokenId(body.token);
      const [account] = id ? await db.select().from(accounts).where(eq(accounts.id, id)) : [];
      if (!account || !verifyToken("verify", body.token, account.email)) {
        return NextResponse.json({ error: "This link is invalid or has expired." }, { status: 400 });
      }
      await db.update(accounts).set({ emailVerifiedAt: new Date() }).where(eq(accounts.id, account.id));
      return NextResponse.json({ ok: true });
    }

    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    if (!isEmailConfigured()) return NextResponse.json({ error: "Email isn't available yet." }, { status: 503 });
    const [account] = await db.select().from(accounts).where(eq(accounts.id, accountId));
    if (!(await allow("verify-send", accountId, 3, 3600))) return tooManyRequests();
    await sendVerificationEmail(account.id, account.email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[verify-email]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
