import { NextRequest, NextResponse } from "next/server";
import { allow } from "@/lib/rate-limit";
import { clientIp, tooManyRequests } from "@/lib/request";
import { getGeneratedVerse, isValidVerseRef } from "@/lib/verse-generator";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ scripture: string; chapter: string; verse: string }> }
) {
  const { scripture, chapter, verse } = await params;
  const ch = Number(chapter);
  const v = Number(verse);

  if (!isValidVerseRef(scripture, ch, v)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await allow("verse", clientIp(req), 30, 60))) return tooManyRequests();

  try {
    return NextResponse.json(await getGeneratedVerse(scripture, ch, v), {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch (err) {
    console.error("[verse API]", err);
    return NextResponse.json({ error: "Failed to generate verse" }, { status: 500 });
  }
}
