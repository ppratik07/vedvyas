import type { UserProgress } from "@/lib/types";
import { withDerived } from "@/lib/progress";

function byId<T extends { id: string }>(stored: T[], incoming: T[], max: number): T[] {
  const incomingIds = new Set(incoming.map((x) => x.id));
  return [...incoming, ...stored.filter((x) => !incomingIds.has(x.id))].slice(0, max);
}

/** Combines two devices' progress so a stale save can't erase newer entries. */
export function mergeProgress(stored: UserProgress, incoming: UserProgress): UserProgress {
  const storedDate = stored.lastReadDate ?? "";
  const incomingDate = incoming.lastReadDate ?? "";
  const latest = incomingDate >= storedDate ? incoming : stored;
  const readVerses = { ...stored.readVerses };
  for (const [id, refs] of Object.entries(incoming.readVerses)) {
    const seen = new Set(refs);
    readVerses[id] = [...(readVerses[id] ?? []).filter((r) => !seen.has(r)), ...refs];
  }
  return withDerived({
    ...incoming,
    versesRead: Math.max(stored.versesRead, incoming.versesRead),
    bestStreak: Math.max(stored.bestStreak, incoming.bestStreak, stored.streakDays),
    streakDays: storedDate === incomingDate ? Math.max(stored.streakDays, incoming.streakDays) : latest.streakDays,
    lastReadDate: latest.lastReadDate,
    streakHistory: [...new Set([...stored.streakHistory, ...incoming.streakHistory])].sort().slice(-7),
    bookmarks: byId(stored.bookmarks, incoming.bookmarks, 500),
    journal: byId(stored.journal, incoming.journal, 1000),
    readVerses,
  });
}
