import { NextRequest, NextResponse, after } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { appLink, isEmailConfigured, sendEmail } from "@/lib/email";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";
import { createToken } from "@/lib/tokens";

export async function POST(req: NextRequest) {
  try {
    if (!isEmailConfigured()) {
      return NextResponse.json({ error: "Password reset by email isn't available yet." }, { status: 503 });
    }
    if (!(await allow("forgot-ip", clientIp(req), 5, 3600))) return tooManyRequests();

    const body = await readJson(req);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email.includes("@") || email.length > 254) return NextResponse.json({ error: "Valid email is required" }, { status: 400 });

    // Runs after the response, so timing doesn't reveal whether the account exists
    after(async () => {
      try {
        if (!(await allow("forgot-email", email, 3, 3600))) return;
        const [account] = await db.select().from(accounts).where(eq(accounts.email, email));
        if (!account) return;
        // Bound to the current password hash, so the link works only once
        const token = createToken("reset", account.id, 3600, account.password);
        await sendEmail(email, "Reset your Ved Vyas password", `Choose a new password:\n\n${appLink(`/reset-password#${token}`)}\n\nThe link expires in 1 hour. Ignore this email if you didn't ask for it.`);
      } catch (err) {
        console.error("[forgot-password]", (err as Error).message);
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[forgot-password]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
