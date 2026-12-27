import { describe, expect, it } from "vitest";
import { citationToHref } from "@/lib/citations";
import { GITA_VERSE_COUNTS, SCRIPTURES } from "@/lib/data/scriptures";
import { mergeProgress } from "@/lib/merge";
import { addReadVerse, scriptureWithProgress, withDerived } from "@/lib/progress";
import { describeReference, toMarkdown } from "@/lib/references";
import { FRESH_PROGRESS } from "@/lib/store/userProgress";
import { parseProgress } from "@/lib/validation";

const gita = SCRIPTURES.find((s) => s.id === "bhagavad-gita")!;
const wholeGita = GITA_VERSE_COUNTS.flatMap((n, ch) => Array.from({ length: n }, (_, i) => `${ch}.${i + 1}`));

describe("completion", () => {
  const pct = (refs: string[]) => withDerived({ ...FRESH_PROGRESS, readVerses: { "bhagavad-gita": refs } }).scriptureProgress["bhagavad-gita"];

  it("counts distinct, existing verses", () => {
    expect(pct([])).toBeUndefined();
    expect(pct(["1.1"])).toBe(1);
    expect(pct(["99.1", "1.400"])).toBeUndefined();
    expect(pct(wholeGita.slice(1))).toBe(99);
    expect(pct(wholeGita)).toBe(100);
  });

  it("resumes at the most recently read verse", () => {
    let readVerses = addReadVerse({}, "bhagavad-gita", "2.47");
    readVerses = addReadVerse(readVerses, "bhagavad-gita", "3.1");
    readVerses = addReadVerse(readVerses, "bhagavad-gita", "2.47");
    expect(readVerses["bhagavad-gita"]).toEqual(["3.1", "2.47"]);
    const card = scriptureWithProgress(gita, withDerived({ ...FRESH_PROGRESS, readVerses }));
    expect(card).toMatchObject({ href: "/reader/bhagavad-gita/2/47", lastReadLabel: "Chapter 2.47" });
  });
});

describe("milestones and best streak", () => {
  it("keeps the best streak and its milestones after a streak ends", () => {
    const stored = { ...FRESH_PROGRESS, versesRead: 10, streakDays: 7, lastReadDate: "2026-12-01" };
    const merged = mergeProgress(stored, { ...FRESH_PROGRESS, versesRead: 11, streakDays: 1, lastReadDate: "2026-12-27" });
    expect(merged).toMatchObject({ streakDays: 1, bestStreak: 7, milestones: 4 });
  });
});

describe("syncing read verses", () => {
  it("combines devices", () => {
    const stored = { ...FRESH_PROGRESS, readVerses: { "bhagavad-gita": ["1.1", "1.2"] } };
    const merged = mergeProgress(stored, { ...FRESH_PROGRESS, readVerses: { "bhagavad-gita": ["1.1", "1.3"] } });
    expect(merged.readVerses["bhagavad-gita"]).toEqual(["1.2", "1.1", "1.3"]);
  });

  it("accepts saves without the new fields and rejects bad refs", () => {
    const old: Record<string, unknown> = { ...FRESH_PROGRESS };
    delete old.readVerses;
    delete old.bestStreak;
    expect(parseProgress(old)).toMatchObject({ readVerses: {}, bestStreak: 0 });
    expect(parseProgress({ ...FRESH_PROGRESS, readVerses: { "bhagavad-gita": ["<b>"] } })).toBeNull();
  });
});

describe("citationToHref", () => {
  it("links only verses the reader can open", () => {
    expect(citationToHref("BG 2.47")).toBe("/reader/bhagavad-gita/2/47");
    expect(citationToHref("RV 10.129")).toBe("/reader/rig-veda/10/129");
    expect(citationToHref("KU 1.1")).toBe("");
    expect(citationToHref("BG 2.99")).toBe("");
  });
});

describe("editing and deleting entries", () => {
  const entry = (id: string, note = "n", updatedAt?: string) => ({ id, reference: "bhagavad-gita 2.47", quote: "q", note, createdAt: "2026-12-27T00:00:00Z", ...(updatedAt && { updatedAt }) });
  const withJournal = (...journal: ReturnType<typeof entry>[]) => ({ ...FRESH_PROGRESS, journal });

  it("keeps deleted entries deleted, whichever device saves", () => {
    const afterDelete = mergeProgress(withJournal(entry("a"), entry("b")), { ...withJournal(entry("b")), deletedIds: ["a"] });
    expect(afterDelete.journal.map((j) => j.id)).toEqual(["b"]);
    expect(mergeProgress(afterDelete, withJournal(entry("a"), entry("b"))).journal.map((j) => j.id)).toEqual(["b"]);
  });

  it("keeps the newest edit", () => {
    const edited = withJournal(entry("a", "new", "2026-12-28T00:00:00Z"));
    expect(mergeProgress(edited, withJournal(entry("a", "old"))).journal[0].note).toBe("new");
    expect(mergeProgress(withJournal(entry("a", "old")), edited).journal[0].note).toBe("new");
    expect(parseProgress(edited)?.journal[0].updatedAt).toBe("2026-12-28T00:00:00Z");
  });

  it("links and exports saved references", () => {
    expect(describeReference("bhagavad-gita 2.47")).toEqual({ label: "Bhagavad Gita 2.47", href: "/reader/bhagavad-gita/2/47" });
    expect(describeReference("What is karma?")).toEqual({ label: "What is karma?", href: null });
    expect(toMarkdown(withJournal(entry("a", "my note")))).toContain("### Bhagavad Gita 2.47 (2026-12-27)\n\n> q\n\nmy note");
  });
});
