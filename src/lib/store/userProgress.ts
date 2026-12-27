"use client";

import type { UserProgress, Bookmark, JournalEntry } from "@/lib/types";
import { getAuthUser, logoutUser } from "@/lib/store/auth";
import { emitStoreChange } from "@/lib/store/events";
import { MAX_DELETED_IDS } from "@/lib/validation";
import { addReadVerse, withDerived } from "@/lib/progress";

export const STORAGE_KEY = "vedvyas_progress";

export const FRESH_PROGRESS: UserProgress = {
  _v: 1,
  versesRead: 0,
  streakDays: 0,
  bestStreak: 0,
  lastReadDate: "",
  streakHistory: [],
  milestones: 0,
  bookmarks: [],
  journal: [],
  deletedIds: [],
  readVerses: {},
  scriptureProgress: {},
  currentReadingPath: "bhagavad-gita",
  readingPathIndex: 0,
};

/** Fills in fields that progress saved by an older version doesn't have. */
export function normalizeProgress(saved: UserProgress): UserProgress {
  return withDerived({ ...FRESH_PROGRESS, ...saved });
}

export function resetProgress(): void {
  saveProgress(FRESH_PROGRESS);
}

export function getProgress(): UserProgress {
  if (typeof window === "undefined") return FRESH_PROGRESS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveProgressLocal(FRESH_PROGRESS);
      return { ...FRESH_PROGRESS };
    }
    const parsed = JSON.parse(raw) as UserProgress;
    if (!parsed._v) {
      // Old demo-seeded data — wipe it
      saveProgressLocal(FRESH_PROGRESS);
      return { ...FRESH_PROGRESS };
    }
    return normalizeProgress(parsed);
  } catch {
    return FRESH_PROGRESS;
  }
}

/** Write to localStorage only (no DB sync). Use internally to avoid loops. */
function saveProgressLocal(progress: UserProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  emitStoreChange();
}

/** Write to localStorage and async-sync to DB if user is logged in. */
export function saveProgress(progress: UserProgress): void {
  saveProgressLocal(progress);
  const auth = getAuthUser();
  if (auth?.accountId) {
    fetch("/api/progress", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress }),
    })
      .then((res) => {
        // Session missing or expired: drop the stale client-side login
        if (res.status === 401) logoutUser();
      })
      .catch(() => {/* best-effort */});
  }
}

/**
 * Load progress from DB into localStorage.
 * Called on login so the user sees their real data immediately.
 */
export async function loadProgressFromDb(): Promise<void> {
  try {
    const res = await fetch("/api/progress");
    if (!res.ok) return;
    const data = await res.json() as { progress?: UserProgress };
    if (data.progress) {
      saveProgressLocal({ ...data.progress, _v: 1 });
    }
  } catch {
    // Network error — fall back to localStorage
  }
}

/** Counts a verse once per browser tab session and updates the streak. */
export function markVerseRead(scripture: string, chapter: number, verse: number): void {
  const verseRef = `${scripture} ${chapter}.${verse}`;
  const seenKey = `vedvyas_read:${verseRef}`;
  if (sessionStorage.getItem(seenKey)) return;
  sessionStorage.setItem(seenKey, "1");

  const p = getProgress();
  const today = new Date().toISOString().split("T")[0];

  p.versesRead += 1;
  p.readVerses = addReadVerse(p.readVerses, scripture, `${chapter}.${verse}`);

  if (p.lastReadDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().split("T")[0];
    if (p.lastReadDate === yStr) {
      p.streakDays += 1;
    } else {
      p.streakDays = 1;
    }
    p.lastReadDate = today;
    if (!p.streakHistory.includes(today)) {
      p.streakHistory = [...p.streakHistory.slice(-6), today];
    }
  }

  saveProgress(withDerived(p));
}

export function addBookmark(bookmark: Omit<Bookmark, "id" | "savedAt">): void {
  const p = getProgress();
  // Copy, never mutate: these arrays can be FRESH_PROGRESS's own
  saveProgress({
    ...p,
    bookmarks: [{ ...bookmark, id: `bm${Date.now()}`, savedAt: new Date().toISOString() }, ...p.bookmarks],
  });
}

export function addJournalEntry(entry: Omit<JournalEntry, "id" | "createdAt">): void {
  const p = getProgress();
  // Copy, never mutate: these arrays can be FRESH_PROGRESS's own
  saveProgress({
    ...p,
    journal: [{ ...entry, id: `j${Date.now()}`, createdAt: new Date().toISOString() }, ...p.journal],
  });
}

export function updateJournalNote(id: string, note: string): void {
  const p = getProgress();
  saveProgress({
    ...p,
    journal: p.journal.map((j) => (j.id === id ? { ...j, note, updatedAt: new Date().toISOString() } : j)),
  });
}

/** Removes bookmarks or journal entries here and, once synced, from the account. */
export function removeEntries(ids: string[]): void {
  const p = getProgress();
  saveProgress({
    ...p,
    bookmarks: p.bookmarks.filter((b) => !ids.includes(b.id)),
    journal: p.journal.filter((j) => !ids.includes(j.id)),
    deletedIds: [...p.deletedIds, ...ids].slice(-MAX_DELETED_IDS),
  });
}
