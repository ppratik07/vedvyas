import { NextRequest, NextResponse } from "next/server";
import { complete, isAiConfigured } from "@/lib/ai";
import type { SearchResult } from "@/lib/types";
import { allow } from "@/lib/rate-limit";
import { clientIp, readJson, tooManyRequests } from "@/lib/request";

const SYSTEM_PROMPT = `You are a scholar of Hindu scriptures — the Vedas, Upanishads, Bhagavad Gita, Ramayana, and Mahabharata. When answering questions:
1. Draw from multiple scriptures when relevant.
2. Quote specific verses (cite them like "BG 2.47", "RV 10.129", "KU 1.1", etc.).
3. Explain complex philosophical terms (karma, dharma, atman, brahman, moksha, maya, etc.) clearly.
4. Be respectful, scholarly, and nuanced.

Respond ONLY with a valid JSON object (no markdown fences) in this exact shape:
{
  "synthesis": "<rich multi-paragraph HTML-safe explanation using <em> for emphasis and <strong> for key terms>",
  "citations": [
    { "id": "BG 2.47", "verse": "karmany-evadhikaras te...", "context": "On the nature of action" },
    { "id": "BG 4.17", "verse": "karmano hy api boddavyam...", "context": "On right understanding of action" },
    { "id": "BG 3.9", "verse": "yajnarthat karmano nyatra...", "context": "On sacrifice and bondage" }
  ],
  "relatedConcepts": ["Svadharma", "Bhakti Yoga", "Prakriti", "Gunas", "Samsara", "Purushartha"],
  "visualStudyTitle": "The Path of Renunciation"
}`;

function sanitizeInput(input: string): string {
  return input.replace(/[<>]/g, "").substring(0, 500).trim();
}

export async function POST(req: NextRequest) {
  try {
    if (!(await allow("search", clientIp(req), 10, 60))) return tooManyRequests();

    const body = await readJson(req);
    if (!body || typeof body.query !== "string") {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const query = sanitizeInput(body.query);
    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    // Never pass off canned text as an answer to the user's question
    if (!isAiConfigured()) {
      return NextResponse.json({ error: "AI search isn't available yet." }, { status: 503 });
    }

    // Caps total AI spend even if client IPs are spoofed
    if (!(await allow("ai-search", "global", 1000, 86400))) return tooManyRequests();

    const raw = await complete(`Question: ${query}`, SYSTEM_PROMPT, 4000);

    let result: SearchResult;
    try {
      result = JSON.parse(raw);
    } catch {
      result = {
        synthesis: raw,
        citations: [],
        relatedConcepts: [],
        visualStudyTitle: "Scriptural Study",
      };
    }

    // Model output may not match the expected shape; normalize before returning
    result = {
      synthesis: String(result?.synthesis ?? ""),
      visualStudyTitle: String(result?.visualStudyTitle ?? "Scriptural Study"),
      relatedConcepts: (Array.isArray(result?.relatedConcepts) ? result.relatedConcepts : []).map(String),
      citations: (Array.isArray(result?.citations) ? result.citations : []).map((c) => ({
        id: String(c?.id ?? ""),
        verse: String(c?.verse ?? ""),
        context: String(c?.context ?? ""),
        href: citationToHref(String(c?.id ?? "")),
      })),
    };

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Search API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function citationToHref(id: string): string {
  // Parse "BG 2.47" → /reader/bhagavad-gita/2/47
  const bgMatch = id.match(/BG\s+(\d+)\.(\d+)/i);
  if (bgMatch) return `/reader/bhagavad-gita/${bgMatch[1]}/${bgMatch[2]}`;

  const rvMatch = id.match(/RV\s+(\d+)\.(\d+)/i);
  if (rvMatch) return `/reader/rig-veda/${rvMatch[1]}/${rvMatch[2]}`;

  return "/reader/bhagavad-gita/1/1";
}
