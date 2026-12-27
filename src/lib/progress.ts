import type { Scripture, ScriptureWithProgress, UserProgress } from "@/lib/types";
import { SCRIPTURES, getVerseCount } from "@/lib/data/scriptures";

const VERSE_MILESTONES = [1, 10, 50, 100, 250, 500, 1000];
const STREAK_MILESTONES = [3, 7, 30, 100];

function completionPercent(scripture: Scripture, readVerses: string[]): number {
  let total = 0;
  for (let ch = 1; ch <= scripture.chaptersCount; ch++) total += getVerseCount(scripture.id, ch);

  const read = [...new Set(readVerses)].filter((ref) => {
    const [ch, v] = ref.split(".").map(Number);
    return ch >= 1 && ch <= scripture.chaptersCount && v >= 1 && v <= getVerseCount(scripture.id, ch);
  }).length;

  // Any reading shows as at least 1%; only a finished text shows 100%
  return read === 0 ? 0 : Math.max(1, Math.floor((read / total) * 100));
}

/** Recomputes the values that follow from what was read, so they can't drift from it. */
export function withDerived(p: UserProgress): UserProgress {
  const bestStreak = Math.max(p.bestStreak, p.streakDays);
  const scriptureProgress: Record<string, number> = {};
  for (const s of SCRIPTURES) {
    const pct = completionPercent(s, p.readVerses[s.id] ?? []);
    if (pct > 0) scriptureProgress[s.id] = pct;
  }
  const milestones =
    VERSE_MILESTONES.filter((n) => p.versesRead >= n).length +
    STREAK_MILESTONES.filter((n) => bestStreak >= n).length +
    Object.values(scriptureProgress).filter((pct) => pct === 100).length;
  return { ...p, bestStreak, scriptureProgress, milestones };
}

/** Records a verse as read; the most recently read verse is always last. */
export function addReadVerse(readVerses: Record<string, string[]>, scripture: string, ref: string): Record<string, string[]> {
  return { ...readVerses, [scripture]: [...(readVerses[scripture] ?? []).filter((r) => r !== ref), ref] };
}

/** The scripture card's data: how much was read, and a link to resume there. */
export function scriptureWithProgress(s: Scripture, progress: UserProgress | null): ScriptureWithProgress {
  const last = progress?.readVerses[s.id]?.at(-1);
  return {
    ...s,
    completionPercent: progress?.scriptureProgress[s.id] ?? 0,
    lastReadLabel: last ? `${s.chapterLabel} ${last}` : "Not started",
    href: last ? `/reader/${s.id}/${last.replace(".", "/")}` : s.href,
  };
}
