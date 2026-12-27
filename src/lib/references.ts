import { SCRIPTURES } from "@/lib/data/scriptures";
import type { UserProgress } from "@/lib/types";

/** Label and reader link for a saved reference such as "bhagavad-gita 2.47". Other text (e.g. a search) has no link. */
export function describeReference(reference: string): { label: string; href: string | null } {
  const match = reference.match(/^([a-z-]+) (\d+)\.(\d+)$/);
  const scripture = match && SCRIPTURES.find((s) => s.id === match[1]);
  if (!scripture) return { label: reference, href: null };
  return { label: `${scripture.title} ${match[2]}.${match[3]}`, href: `/reader/${scripture.id}/${match[2]}/${match[3]}` };
}

const quoteBlock = (text: string) => text.split("\n").map((line) => `> ${line}`).join("\n");

export function toMarkdown({ journal, bookmarks }: Pick<UserProgress, "journal" | "bookmarks">): string {
  const parts = ["# Ved Vyas journal and bookmarks"];
  if (journal.length > 0) parts.push("## Journal");
  for (const j of journal) {
    parts.push(`### ${describeReference(j.reference).label} (${j.createdAt.slice(0, 10)})`);
    if (j.quote) parts.push(quoteBlock(j.quote));
    parts.push(j.note);
  }
  if (bookmarks.length > 0) parts.push("## Bookmarks");
  for (const b of bookmarks) {
    const tags = b.tags.length > 0 ? ` [${b.tags.join(", ")}]` : "";
    parts.push(`### ${describeReference(b.reference).label} (${b.savedAt.slice(0, 10)})${tags}`, quoteBlock(b.preview));
  }
  return parts.join("\n\n") + "\n";
}
