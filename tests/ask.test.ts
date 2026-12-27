import { describe, expect, it } from "vitest";
import { FALLBACK_VERSE } from "@/lib/api/gita";
import { buildAskMessages, parseTurns } from "@/lib/ask";

describe("asking about a verse", () => {
  it("keeps only the last three valid turns, shortened", () => {
    const turn = (n: number) => ({ question: `q${n}`, answer: "a".repeat(9000) });
    const turns = parseTurns([turn(1), turn(2), turn(3), turn(4)]);
    expect(turns.map((t) => t.question)).toEqual(["q2", "q3", "q4"]);
    expect(turns[0].answer).toHaveLength(4000);
    expect(parseTurns([{ role: "system", content: "x" }, null])).toEqual([]);
    expect(parseTurns("x")).toEqual([]);
  });

  it("gives the model the verse, the conversation, and a warning for AI-written text", () => {
    const messages = buildAskMessages("Bhagavad Gita", FALLBACK_VERSE, [{ question: "q", answer: "a" }], "why?");
    expect(messages.map((m) => m.role)).toEqual(["system", "user", "assistant", "user"]);
    expect(messages[0].content).toContain(FALLBACK_VERSE.slok);
    expect(messages[0].content).not.toContain("written by an AI model");
    expect(buildAskMessages("Ramayan", { ...FALLBACK_VERSE, aiGenerated: true }, [], "why?")[0].content).toContain("written by an AI model");
  });
});
