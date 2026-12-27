import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userProgress } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { UserProgress } from "@/lib/types";
import { getSessionAccountId } from "@/lib/session";
import { allow } from "@/lib/rate-limit";
import { readJson, tooManyRequests } from "@/lib/request";
import { parseProgress } from "@/lib/validation";

// GET /api/progress — returns the signed-in user's progress
export async function GET() {
  try {
    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

    const rows = await db.select().from(userProgress).where(eq(userProgress.accountId, accountId));
    if (rows.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const row = rows[0];
    const progress: UserProgress = {
      _v: 1,
      versesRead: row.versesRead,
      streakDays: row.streakDays,
      lastReadDate: row.lastReadDate,
      streakHistory: (row.streakHistory as string[]) ?? [],
      milestones: row.milestones,
      bookmarks: (row.bookmarks as UserProgress["bookmarks"]) ?? [],
      journal: (row.journal as UserProgress["journal"]) ?? [],
      scriptureProgress: (row.scriptureProgress as Record<string, number>) ?? {},
      currentReadingPath: row.currentReadingPath,
      readingPathIndex: row.readingPathIndex,
    };
    return NextResponse.json({ progress });
  } catch (err) {
    console.error("[progress GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PUT /api/progress  — body: { progress }
export async function PUT(req: NextRequest) {
  try {
    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

    if (!(await allow("progress", accountId, 120, 60))) return tooManyRequests();

    const body = await readJson(req, 1_000_000);
    const progress = parseProgress(body?.progress);
    if (!progress) return NextResponse.json({ error: "Invalid progress" }, { status: 400 });

    await db
      .update(userProgress)
      .set({
        versesRead: progress.versesRead,
        streakDays: progress.streakDays,
        lastReadDate: progress.lastReadDate ?? "",
        streakHistory: progress.streakHistory,
        milestones: progress.milestones,
        bookmarks: progress.bookmarks,
        journal: progress.journal,
        scriptureProgress: progress.scriptureProgress,
        currentReadingPath: progress.currentReadingPath,
        readingPathIndex: progress.readingPathIndex,
        updatedAt: new Date(),
      })
      .where(eq(userProgress.accountId, accountId));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[progress PUT]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
