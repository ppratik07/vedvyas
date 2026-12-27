"use client";

import { useState } from "react";
import { addJournalEntry } from "@/lib/store/userProgress";

interface ScholarlyNoteProps {
  reference: string;
  quote: string;
}

export default function ScholarlyNote({ reference, quote }: ScholarlyNoteProps) {
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!note.trim()) return;
    addJournalEntry({ reference, quote, note: note.trim() });
    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-[#E8D5B8] p-4 flex flex-col gap-3 shadow-sm">
      <p className="text-xs font-semibold text-[#3B2415]">Your reflection</p>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        aria-label="Your reflection on this verse"
        placeholder="Add a note to your journal…"
        maxLength={5000}
        className="w-full text-xs text-[#3B2415] placeholder:text-[#B8906A] bg-transparent border-none outline-none resize-none leading-relaxed"
        rows={4}
      />
      {note.trim() && (
        <button onClick={handleSave} className="self-start text-xs text-[#C17D3C] font-medium hover:text-[#9B6020]">
          Save to journal
        </button>
      )}
      {saved && <p role="status" className="text-xs text-emerald-700">Saved to your journal</p>}
    </div>
  );
}
