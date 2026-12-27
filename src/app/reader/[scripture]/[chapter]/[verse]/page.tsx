import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import ReaderClient from "./ReaderClient";
import Link from "next/link";
import { isAiConfigured } from "@/lib/ai";
import { notFound } from "next/navigation";
import { SCRIPTURES } from "@/lib/data/scriptures";
import { loadVerse, verseExists } from "@/lib/load-verse";

interface Params {
  params: Promise<{
    scripture: string;
    chapter: string;
    verse: string;
  }>;
}

export default async function ReaderPage({ params }: Params) {
  const { scripture, chapter, verse } = await params;
  const ch = parseInt(chapter, 10);
  const v = parseInt(verse, 10);

  if (!verseExists(scripture, ch, v)) notFound();
  const verseData = await loadVerse(scripture, ch, v);

  const scriptureData = SCRIPTURES.find((s) => s.id === scripture);
  const scriptureTitle = scriptureData?.title ?? scripture;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar title={scriptureTitle} subtitle="Sacred Text" />
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {verseData ? (
            <ReaderClient
              key={`${scripture}-${ch}-${v}`}
              verse={verseData}
              scripture={scripture}
              chapter={ch}
              verseNum={v}
              canAsk={isAiConfigured()}
            />
          ) : (
            <div className="p-10 text-center text-[#8B6344]">
              <p className="font-display text-xl text-[#3B2415] mb-2">This verse isn&apos;t available right now</p>
              <p className="text-sm mb-4">{scriptureTitle} {ch}.{v} couldn&apos;t be loaded. Please try again later.</p>
              <Link href="/reader" className="text-sm text-[#C17D3C] hover:underline">Back to collections</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
