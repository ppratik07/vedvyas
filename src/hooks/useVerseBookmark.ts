"use client";

import { useProgress } from "@/hooks/useProgress";
import { addBookmark } from "@/lib/store/userProgress";
import type { GitaVerse } from "@/lib/types";

export function useVerseBookmark(verse: GitaVerse, scripture: string, chapter: number, verseNum: number) {
  const { progress } = useProgress();
  const reference = `${scripture} ${chapter}.${verseNum}`;
  const bookmarked = progress?.bookmarks.some((b) => b.reference === reference) ?? false;

  const bookmark = () => {
    if (bookmarked) return;
    addBookmark({
      title: `Verse ${chapter}.${verseNum}`,
      reference,
      preview: verse.slok.slice(0, 500),
      tags: verse.aiGenerated ? ["AI generated"] : [],
    });
  };

  return { reference, bookmarked, bookmark };
}
