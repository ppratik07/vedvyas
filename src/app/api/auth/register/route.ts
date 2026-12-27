import { NextRequest, NextResponse, after } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { accounts, userProgress } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createSession } from "@/lib/session";
import { isEmailConfigured } from "@/lib/email";
import { sendVerificationEmail } from "@/lib/verification";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    // Also slows down probing for which emails are registered
    if (!(await allow("register", clientIp(req), 5, 3600))) return tooManyRequests();

    const body = await readJson(req);
    const name = body?.name;
    const email = body?.email;
    const password = body?.password;

    if (typeof name !== "string" || !name.trim() || name.length > 100) return NextResponse.json({ error: "Name is required (up to 100 characters)" }, { status: 400 });
    if (typeof email !== "string" || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    // bcrypt ignores everything past 72 bytes
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) return NextResponse.json({ error: "Password must be 8 to 72 characters" }, { status: 400 });

    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate
    const existing = await db.select({ id: accounts.id }).from(accounts).where(eq(accounts.email, normalizedEmail));
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);
    const accountId = randomUUID();
    const progressId = randomUUID();

    await db.transaction(async (tx) => {
      await tx.insert(accounts).values({
        id: accountId,
        name: name.trim(),
        email: normalizedEmail,
        password: hashed,
      });
      await tx.insert(userProgress).values({ id: progressId, accountId });
    });

    await createSession(accountId, 0);

    if (isEmailConfigured()) {
      after(() => sendVerificationEmail(accountId, normalizedEmail).catch((err) => console.error("[register] verification email", err.message)));
    }

    return NextResponse.json({
      id: accountId,
      name: name.trim(),
      email: normalizedEmail,
      avatarInitial: name.trim().charAt(0).toUpperCase(),
    });
  } catch (err) {
    // Unique violation: the same email registered concurrently
    if ((err as { cause?: { code?: string } }).cause?.code === "23505") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    console.error("[register]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
