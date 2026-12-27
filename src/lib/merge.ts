import type { UserProgress } from "@/lib/types";

function byId<T extends { id: string }>(stored: T[], incoming: T[], max: number): T[] {
  const incomingIds = new Set(incoming.map((x) => x.id));
  return [...incoming, ...stored.filter((x) => !incomingIds.has(x.id))].slice(0, max);
}

/** Combines two devices' progress so a stale save can't erase newer entries. */
export function mergeProgress(stored: UserProgress, incoming: UserProgress): UserProgress {
  const storedDate = stored.lastReadDate ?? "";
  const incomingDate = incoming.lastReadDate ?? "";
  const latest = incomingDate >= storedDate ? incoming : stored;
  const scriptureProgress = { ...stored.scriptureProgress };
  for (const [key, pct] of Object.entries(incoming.scriptureProgress)) {
    scriptureProgress[key] = Math.max(pct, scriptureProgress[key] ?? 0);
  }
  return {
    ...incoming,
    versesRead: Math.max(stored.versesRead, incoming.versesRead),
    milestones: Math.max(stored.milestones, incoming.milestones),
    streakDays: storedDate === incomingDate ? Math.max(stored.streakDays, incoming.streakDays) : latest.streakDays,
    lastReadDate: latest.lastReadDate,
    streakHistory: [...new Set([...stored.streakHistory, ...incoming.streakHistory])].sort().slice(-7),
    bookmarks: byId(stored.bookmarks, incoming.bookmarks, 500),
    journal: byId(stored.journal, incoming.journal, 1000),
    scriptureProgress,
  };
}
