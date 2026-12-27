import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createSession } from "@/lib/session";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";

// Compared against when no account exists, so response time doesn't reveal it
const DUMMY_HASH = bcrypt.hashSync("no-such-account", 12);

export async function POST(req: NextRequest) {
  try {
    if (!(await allow("login-ip", clientIp(req), 20, 900))) return tooManyRequests();

    const body = await readJson(req);
    const email = body?.email;
    const password = body?.password;

    if (typeof email !== "string" || email.length > 254 || !email.includes("@")) return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    if (typeof password !== "string" || !password || password.length > 200) return NextResponse.json({ error: "Password is required" }, { status: 400 });

    const normalizedEmail = email.trim().toLowerCase();
    if (!(await allow("login-email", normalizedEmail, 10, 900))) return tooManyRequests();

    const [account] = await db.select().from(accounts).where(eq(accounts.email, normalizedEmail));
    const valid = await bcrypt.compare(password, account?.password ?? DUMMY_HASH);
    if (!account || !valid) {
      return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });
    }

    await createSession(account.id, account.sessionVersion);

    return NextResponse.json({
      id: account.id,
      name: account.name,
      email: account.email,
      avatarInitial: account.name.charAt(0).toUpperCase(),
    });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
