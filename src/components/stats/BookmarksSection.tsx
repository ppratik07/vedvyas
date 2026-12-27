"use client";

import { useProgress } from "@/hooks/useProgress";
import Link from "next/link";
import { Bookmark, BookMarked, Trash2 } from "lucide-react";
import { describeReference } from "@/lib/references";
import { removeEntries } from "@/lib/store/userProgress";

export default function BookmarksSection() {
  const { progress } = useProgress();
  if (!progress) return null;

  const bookmarks = progress.bookmarks;

  return (
    <div className="bg-white rounded-2xl border border-[#E8D5B8] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#F5E6D0] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookMarked size={14} className="text-[#C17D3C]" />
          <h3 className="font-semibold text-[#3B2415] text-sm">Bookmarks</h3>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="px-5 py-8 flex flex-col items-center gap-2 text-center">
          <BookMarked size={22} className="text-[#D4B896]" />
          <p className="text-sm font-medium text-[#8B6344]">No bookmarks yet</p>
          <p className="text-xs text-[#B8906A]">Save verses while reading to see them here.</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-[#F5E6D0]">
          {bookmarks.map((bm) => {
            const { label, href } = describeReference(bm.reference);
            return (
          <div key={bm.id} className="px-5 py-3.5 flex gap-3 hover:bg-[#FDF6EC]/50 transition-colors">
            <div className="w-7 h-7 bg-[#FDF6EC] border border-[#E8D5B8] rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <Bookmark size={12} className="text-[#C17D3C] fill-[#C17D3C]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#3B2415] leading-tight truncate">
                {href ? <Link href={href} className="hover:text-[#C17D3C] hover:underline">{label}</Link> : bm.title}
              </p>
              <p className="text-[10px] text-[#8B6344] mt-0.5 truncate">{href ? bm.preview : `${label} — ${bm.preview}`}</p>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {bm.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[9px] uppercase tracking-wider font-bold bg-[#F5E6D0] text-[#8B6344] px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => removeEntries([bm.id])}
              className="self-start p-1.5 rounded text-[#B8906A] hover:text-[#C17D3C] hover:bg-[#F5E6D0] transition-colors"
              title="Remove bookmark"
              aria-label={`Remove bookmark ${label}`}
            >
              <Trash2 size={12} />
            </button>
          </div>
            );
          })}
      </div>
      )}
    </div>
  );
}
