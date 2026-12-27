"use client";

import { useProgress } from "@/hooks/useProgress";
import { addBookmark, removeEntries } from "@/lib/store/userProgress";
import type { GitaVerse } from "@/lib/types";

export function useVerseBookmark(verse: GitaVerse, scripture: string, chapter: number, verseNum: number) {
  const { progress } = useProgress();
  const reference = `${scripture} ${chapter}.${verseNum}`;
  const existing = progress?.bookmarks.filter((b) => b.reference === reference).map((b) => b.id) ?? [];
  const bookmarked = existing.length > 0;

  const toggleBookmark = () => {
    if (bookmarked) return removeEntries(existing);
    addBookmark({
      title: `Verse ${chapter}.${verseNum}`,
      reference,
      preview: verse.slok.slice(0, 500),
      tags: verse.aiGenerated ? ["AI generated"] : [],
    });
  };

  return { reference, bookmarked, toggleBookmark };
}
