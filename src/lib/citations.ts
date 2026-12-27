import { getVerseCount } from "@/lib/data/scriptures";

/** Reader link for a citation like "BG 2.47", or "" when the app can't open that exact verse. */
export function citationToHref(id: string): string {
  const match = id.match(/\b(BG|RV)\s+(\d+)\.(\d+)/i);
  if (!match) return "";
  const chapter = Number(match[2]);
  const verse = Number(match[3]);
  if (chapter < 1 || verse < 1) return "";

  if (match[1].toUpperCase() === "BG") {
    return verse <= getVerseCount("bhagavad-gita", chapter) ? `/reader/bhagavad-gita/${chapter}/${verse}` : "";
  }
  // The longest Rigveda mandalas have 191 hymns
  return chapter <= 10 && verse <= 191 ? `/reader/rig-veda/${chapter}/${verse}` : "";
}
