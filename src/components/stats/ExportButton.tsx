"use client";

import { Download } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { toMarkdown } from "@/lib/references";

export default function ExportButton() {
  const { progress } = useProgress();
  if (!progress || progress.journal.length + progress.bookmarks.length === 0) return null;

  const download = () => {
    const url = URL.createObjectURL(new Blob([toMarkdown(progress)], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "vedvyas-journal.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <button
      onClick={download}
      className="shrink-0 inline-flex items-center gap-2 text-sm font-medium text-[#C17D3C] border border-[#E8D5B8] bg-white hover:bg-[#F5E6D0] px-4 py-2 rounded-xl transition-colors"
    >
      <Download size={14} />
      Export journal and bookmarks
    </button>
  );
}
