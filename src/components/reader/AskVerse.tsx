"use client";

import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { MAX_QUESTION, type AskTurn } from "@/lib/ask";
import { addJournalEntry } from "@/lib/store/userProgress";

interface AskVerseProps {
  scripture: string;
  chapter: number;
  verse: number;
  reference: string;
  quote: string;
}

const SUGGESTIONS = ["Explain this verse simply", "What do the key Sanskrit words mean?", "How can I apply this today?"];

export default function AskVerse({ scripture, chapter, verse, reference, quote }: AskVerseProps) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<AskTurn[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<number[]>([]);

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || pending) return;
    setPending(q);
    setQuestion("");
    setError("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scripture, chapter, verse, question: q, turns: turns.slice(-3) }),
      });
      const data = (await res.json().catch(() => null)) as { answer?: string; error?: string } | null;
      if (res.ok && data?.answer) {
        setTurns([...turns, { question: q, answer: data.answer }]);
      } else {
        setError(data?.error ?? "Couldn't get an answer. Please try again.");
        setQuestion(q);
      }
    } catch {
      setError("Network error. Please check your connection.");
      setQuestion(q);
    } finally {
      setPending(null);
    }
  };

  const save = (turn: AskTurn, index: number) => {
    addJournalEntry({ reference, quote, note: `${turn.question}\n\nAI answer: ${turn.answer}`.slice(0, 5000) });
    setSaved([...saved, index]);
  };

  return (
    <section aria-label="Ask about this verse" className="bg-white rounded-xl border border-[#E8D5B8] p-4 flex flex-col gap-4">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#3B2415] uppercase tracking-wider">
          <Sparkles size={14} className="text-[#C17D3C]" />
          Ask about this verse
        </h3>
        <p className="text-xs text-[#8B6344] mt-1">Answers are written by AI and can be wrong. Don&apos;t include personal information.</p>
      </div>

      <div aria-live="polite" className="flex flex-col gap-4 empty:hidden">
        {turns.map((turn, i) => (
          <div key={i} className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-[#3B2415]">{turn.question}</p>
            <p className="text-sm text-[#3B2415] leading-relaxed whitespace-pre-wrap border-l-2 border-[#C17D3C] pl-3">{turn.answer}</p>
            <button
              onClick={() => save(turn, i)}
              disabled={saved.includes(i)}
              className="self-start text-xs font-medium text-[#C17D3C] enabled:hover:text-[#9B6020] disabled:text-emerald-700"
            >
              {saved.includes(i) ? "Saved to your journal" : "Save to journal"}
            </button>
          </div>
        ))}
        {pending && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-[#3B2415]">{pending}</p>
            <p className="text-sm text-[#8B6344] animate-pulse">Thinking…</p>
          </div>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {turns.length === 0 && !pending && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)} className="text-xs text-[#8B6344] hover:text-[#C17D3C] bg-[#FDF6EC] border border-[#E8D5B8] hover:border-[#C17D3C] px-3 py-1.5 rounded-full transition-colors">
              {s}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); ask(question); }} className="flex gap-2">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={MAX_QUESTION}
          aria-label="Your question about this verse"
          placeholder={turns.length > 0 ? "Ask a follow-up…" : "Ask a question…"}
          className="flex-1 min-w-0 text-sm text-[#3B2415] placeholder:text-[#B8906A] border border-[#E8D5B8] focus:border-[#C17D3C] rounded-lg px-3 py-2 outline-none"
        />
        <button disabled={!question.trim() || pending !== null} aria-label="Ask" className="px-3 rounded-lg bg-[#C17D3C] enabled:hover:bg-[#A86830] text-white disabled:opacity-40 transition-colors">
          <Send size={14} />
        </button>
      </form>
    </section>
  );
}
