import type { UserProgress } from "@/lib/types";

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const isStr = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;
const isInt = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;

/** Keeps only the listed string fields; returns null if any is missing or too long. */
function pick(v: unknown, fields: Record<string, number>): Obj | null {
  if (!isObj(v)) return null;
  const out: Obj = {};
  for (const [key, max] of Object.entries(fields)) {
    if (!isStr(v[key], max)) return null;
    out[key] = v[key];
  }
  return out;
}

function list<T>(v: unknown, max: number, item: (x: unknown) => T | null): T[] | null {
  if (!Array.isArray(v) || v.length > max) return null;
  const out = v.map(item);
  return out.every((x) => x !== null) ? (out as T[]) : null;
}

export function parseProgress(v: unknown): UserProgress | null {
  if (!isObj(v)) return null;

  const streakHistory = list(v.streakHistory, 31, (d) => (isStr(d, 10) ? d : null));
  const bookmarks = list(v.bookmarks, 500, (b) => {
    const base = pick(b, { id: 64, title: 300, reference: 100, preview: 2000, savedAt: 40 });
    const tags = list((b as Obj)?.tags, 20, (t) => (isStr(t, 50) ? t : null));
    return base && tags ? { ...base, tags } : null;
  });
  const journal = list(v.journal, 1000, (j) => pick(j, { id: 64, reference: 100, quote: 2000, note: 5000, createdAt: 40 }));
  const scriptureProgress =
    isObj(v.scriptureProgress) &&
    Object.keys(v.scriptureProgress).length <= 50 &&
    Object.entries(v.scriptureProgress).every(([k, n]) => k.length <= 50 && typeof n === "number" && n >= 0 && n <= 100)
      ? (v.scriptureProgress as Record<string, number>)
      : null;
  const lastReadDate = v.lastReadDate ?? "";

  if (
    !streakHistory || !bookmarks || !journal || !scriptureProgress ||
    !isInt(v.versesRead, 10_000_000) || !isInt(v.streakDays, 100_000) || !isInt(v.milestones, 100_000) ||
    !isInt(v.readingPathIndex, 1000) || !isStr(v.currentReadingPath, 50) || !isStr(lastReadDate, 10)
  ) {
    return null;
  }

  return {
    versesRead: v.versesRead,
    streakDays: v.streakDays,
    milestones: v.milestones,
    readingPathIndex: v.readingPathIndex,
    currentReadingPath: v.currentReadingPath,
    lastReadDate,
    streakHistory,
    bookmarks: bookmarks as unknown as UserProgress["bookmarks"],
    journal: journal as unknown as UserProgress["journal"],
    scriptureProgress,
  };
}
