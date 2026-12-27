import { NextRequest, NextResponse } from "next/server";
import { chat, isAiConfigured } from "@/lib/ai";
import { MAX_QUESTION, buildAskMessages, parseTurns } from "@/lib/ask";
import { SCRIPTURES } from "@/lib/data/scriptures";
import { loadVerse } from "@/lib/load-verse";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";

// POST /api/ask  — body: { scripture, chapter, verse, question, turns }
export async function POST(req: NextRequest) {
  try {
    if (!(await allow("ask", clientIp(req), 10, 60))) return tooManyRequests();

    // Three earlier turns of Devanagari text take up to about 40 KB
    const body = await readJson(req, 100_000);
    const question = typeof body?.question === "string" ? body.question.trim() : "";
    if (!body || !question || question.length > MAX_QUESTION) {
      return NextResponse.json({ error: `Enter a question of up to ${MAX_QUESTION} characters.` }, { status: 400 });
    }
    if (!isAiConfigured()) {
      return NextResponse.json({ error: "Asking about verses isn't available yet." }, { status: 503 });
    }

    // Shares the daily cap with AI search, so total spend stays bounded
    if (!(await allow("ai-search", "global", 1000, 86400))) return tooManyRequests();

    // The verse is looked up here rather than trusted from the browser
    const scripture = SCRIPTURES.find((s) => s.id === body.scripture);
    const verse = scripture && (await loadVerse(scripture.id, Number(body.chapter), Number(body.verse)));
    if (!verse) return NextResponse.json({ error: "This verse isn't available right now." }, { status: 404 });

    const answer = await chat(buildAskMessages(scripture.title, verse, parseTurns(body.turns), question));
    if (!answer) throw new Error("AI sent an empty answer");
    return NextResponse.json({ answer });
  } catch (err) {
    console.error("[ask]", err);
    return NextResponse.json({ error: "Couldn't get an answer. Please try again." }, { status: 500 });
  }
}
