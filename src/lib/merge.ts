import type { UserProgress } from "@/lib/types";
import { withDerived } from "@/lib/progress";
import { MAX_DELETED_IDS } from "@/lib/validation";

function byId<T extends { id: string; updatedAt?: string }>(stored: T[], incoming: T[], deleted: Set<string>, max: number): T[] {
  const storedById = new Map(stored.map((x) => [x.id, x]));
  const incomingIds = new Set(incoming.map((x) => x.id));
  // When both have an entry, the most recent edit wins
  const newest = incoming.map((x) => {
    const other = storedById.get(x.id);
    return other && (other.updatedAt ?? "") > (x.updatedAt ?? "") ? other : x;
  });
  return [...newest, ...stored.filter((x) => !incomingIds.has(x.id))].filter((x) => !deleted.has(x.id)).slice(0, max);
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
  const deleted = new Set([...stored.deletedIds, ...incoming.deletedIds]);
  return withDerived({
    ...incoming,
    versesRead: Math.max(stored.versesRead, incoming.versesRead),
    bestStreak: Math.max(stored.bestStreak, incoming.bestStreak, stored.streakDays),
    streakDays: storedDate === incomingDate ? Math.max(stored.streakDays, incoming.streakDays) : latest.streakDays,
    lastReadDate: latest.lastReadDate,
    streakHistory: [...new Set([...stored.streakHistory, ...incoming.streakHistory])].sort().slice(-7),
    bookmarks: byId(stored.bookmarks, incoming.bookmarks, deleted, 500),
    journal: byId(stored.journal, incoming.journal, deleted, 1000),
    deletedIds: [...deleted].slice(-MAX_DELETED_IDS),
    readVerses,
  });
}
