import type { ChatMessage } from "@/lib/ai";
import type { GitaVerse } from "@/lib/types";

export const MAX_QUESTION = 500;
const MAX_TURNS = 3;
const MAX_ANSWER = 4000;

export interface AskTurn {
  question: string;
  answer: string;
}

/** Keeps the latest well-formed turns, shortened, so a long chat can't inflate the prompt. */
export function parseTurns(v: unknown): AskTurn[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(-MAX_TURNS)
    .filter((t) => typeof t?.question === "string" && typeof t?.answer === "string")
    .map((t) => ({ question: t.question.slice(0, MAX_QUESTION), answer: t.answer.slice(0, MAX_ANSWER) }));
}

export function buildAskMessages(title: string, verse: GitaVerse, turns: AskTurn[], question: string): ChatMessage[] {
  const translation = verse.prabhu?.et || verse.siva?.et || verse.san?.et || verse.adi?.et || verse.gambir?.et;
  const commentary = verse.sankar?.ec || verse.sankar?.et || verse.siva?.ec || verse.prabhu?.ec;
  const system = [
    `You help a reader understand one verse: ${title} ${verse.chapter}.${verse.verse}.`,
    `Sanskrit:\n${verse.slok}`,
    verse.transliteration && `Transliteration:\n${verse.transliteration}`,
    translation && `Translation:\n${translation}`,
    commentary && `Commentary:\n${commentary.slice(0, 3000)}`,
    verse.aiGenerated &&
      "The text above was written by an AI model, not taken from a source edition. Explain it as shown, but never present it as authentic scripture, and say so if asked about its source or authenticity.",
    `Answer the reader's questions about this verse, its words, its ideas and how it applies to life. Be clear, respectful and concise: usually one to three short paragraphs.
Where traditions such as Advaita, Vishishtadvaita and Dvaita read it differently, say so. Only quote another verse if you are sure of its wording and number, and say when you are unsure.
If a question has nothing to do with this verse or its tradition, briefly steer back to the verse.
Answer in the language of the question. Write plain text without Markdown or HTML.`,
  ];
  return [
    { role: "system", content: system.filter(Boolean).join("\n\n") },
    ...turns.flatMap((t): ChatMessage[] => [
      { role: "user", content: t.question },
      { role: "assistant", content: t.answer },
    ]),
    { role: "user", content: question },
  ];
}
