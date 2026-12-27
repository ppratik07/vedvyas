"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, Pencil, Trash2 } from "lucide-react";
import { describeReference } from "@/lib/references";
import { removeEntries, updateJournalNote } from "@/lib/store/userProgress";
import type { JournalEntry } from "@/lib/types";

const iconButton = "p-1.5 rounded text-[#B8906A] hover:text-[#C17D3C] hover:bg-[#F5E6D0] transition-colors";
const badge = "text-[10px] uppercase tracking-widest font-bold text-[#C17D3C] bg-[#FDF6EC] px-2 py-0.5 rounded";

export default function JournalEntryItem({ entry, age }: { entry: JournalEntry; age: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const { label, href } = describeReference(entry.reference);

  const save = () => {
    if (!draft?.trim()) return;
    if (draft.trim() !== entry.note) updateJournalNote(entry.id, draft.trim());
    setDraft(null);
  };

  const remove = () => {
    if (window.confirm("Delete this journal entry? This can't be undone.")) removeEntries([entry.id]);
  };

  return (
    <div className="p-5 hover:bg-[#FDF6EC]/50 transition-colors">
      <div className="flex items-center justify-between gap-2 mb-2">
        {href ? <Link href={href} className={`${badge} hover:underline`}>{label}</Link> : <span className={badge}>{label}</span>}
        <div className="flex items-center gap-1 shrink-0">
          <span className="flex items-center gap-1 text-[10px] text-[#B8906A] mr-1">
            <Clock size={9} />
            {age}{entry.updatedAt && " (edited)"}
          </span>
          <button onClick={() => setDraft(entry.note)} className={iconButton} title="Edit note" aria-label={`Edit note on ${label}`}>
            <Pencil size={12} />
          </button>
          <button onClick={remove} className={iconButton} title="Delete entry" aria-label={`Delete note on ${label}`}>
            <Trash2 size={12} />
          </button>
        </div>
      </div>
      {entry.quote && <p className="font-display italic text-[#3B2415] text-sm leading-relaxed mb-2.5">&ldquo;{entry.quote}&rdquo;</p>}
      {draft === null ? (
        <p className="text-xs text-[#5C3A20] leading-relaxed border-l-2 border-[#E8D5B8] pl-3 whitespace-pre-wrap">{entry.note}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={`Note on ${label}`}
            maxLength={5000}
            rows={5}
            className="w-full text-xs text-[#3B2415] leading-relaxed bg-white border border-[#E8D5B8] focus:border-[#C17D3C] rounded-lg p-3 outline-none"
          />
          <div className="flex gap-3 text-xs font-medium">
            <button onClick={save} disabled={!draft.trim()} className="text-[#C17D3C] hover:text-[#9B6020] disabled:opacity-40">Save</button>
            <button onClick={() => setDraft(null)} className="text-[#8B6344] hover:text-[#3B2415]">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
