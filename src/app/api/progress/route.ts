import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userProgress } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { UserProgress } from "@/lib/types";
import { getSessionAccountId } from "@/lib/session";
import { allow } from "@/lib/rate-limit";
import { readJson, tooManyRequests } from "@/lib/request";
import { parseProgress } from "@/lib/validation";
import { mergeProgress } from "@/lib/merge";
import { withDerived } from "@/lib/progress";

function toProgress(row: typeof userProgress.$inferSelect): UserProgress {
  return withDerived({
    _v: 1,
    versesRead: row.versesRead,
    streakDays: row.streakDays,
    bestStreak: row.bestStreak,
    lastReadDate: row.lastReadDate,
    streakHistory: row.streakHistory ?? [],
    milestones: row.milestones,
    bookmarks: (row.bookmarks as UserProgress["bookmarks"]) ?? [],
    journal: (row.journal as UserProgress["journal"]) ?? [],
    deletedIds: row.deletedIds ?? [],
    readVerses: row.readVerses ?? {},
    scriptureProgress: row.scriptureProgress ?? {},
    currentReadingPath: row.currentReadingPath,
    readingPathIndex: row.readingPathIndex,
  });
}

// GET /api/progress — returns the signed-in user's progress
export async function GET() {
  try {
    const accountId = await getSessionAccountId();
    if (!accountId) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

    const rows = await db.select().from(userProgress).where(eq(userProgress.accountId, accountId));
    if (rows.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const progress = toProgress(rows[0]);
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

    // Lock the row and merge, so two devices saving at once don't erase each other
    await db.transaction(async (tx) => {
      const [row] = await tx.select().from(userProgress).where(eq(userProgress.accountId, accountId)).for("update");
      if (!row) return;
      const merged = mergeProgress(toProgress(row), progress);
      await tx
        .update(userProgress)
        .set({
          versesRead: merged.versesRead,
          streakDays: merged.streakDays,
          bestStreak: merged.bestStreak,
          lastReadDate: merged.lastReadDate ?? "",
          streakHistory: merged.streakHistory,
          milestones: merged.milestones,
          bookmarks: merged.bookmarks,
          journal: merged.journal,
          deletedIds: merged.deletedIds,
          readVerses: merged.readVerses,
          scriptureProgress: merged.scriptureProgress,
          currentReadingPath: merged.currentReadingPath,
          readingPathIndex: merged.readingPathIndex,
          updatedAt: new Date(),
        })
        .where(eq(userProgress.accountId, accountId));
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[progress PUT]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
