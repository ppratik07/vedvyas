"use client";

import { Bookmark } from "lucide-react";
import { useVerseBookmark } from "@/hooks/useVerseBookmark";
import type { GitaVerse } from "@/lib/types";

export default function SaveVerseButton({ verse }: { verse: GitaVerse }) {
  const { bookmarked, bookmark } = useVerseBookmark(verse, "bhagavad-gita", verse.chapter, verse.verse);

  return (
    <button
      onClick={bookmark}
      disabled={bookmarked}
      className="inline-flex items-center gap-2 border border-white/20 enabled:hover:border-white/40 bg-white/5 enabled:hover:bg-white/10 text-white/70 enabled:hover:text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
    >
      <Bookmark size={14} className={bookmarked ? "fill-current" : ""} />
      {bookmarked ? "Saved" : "Save Verse"}
    </button>
  );
}
