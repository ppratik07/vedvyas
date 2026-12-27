import type { Scripture } from "@/lib/types";

export const SCRIPTURES: Scripture[] = [
  {
    id: "bhagavad-gita",
    title: "Bhagavad Gita",
    subtitle: "18 Chapters",
    description: "The song of the Lord — Krishna's discourse to Arjuna on the battlefield of Kurukshetra.",
    coverGradient: "from-amber-900 via-amber-700 to-amber-500",
    coverEmoji: "🪷",
    chaptersCount: 18,
    chapterLabel: "Chapter",
    href: "/reader/bhagavad-gita/1/1",
  },
  {
    id: "ramayana",
    title: "Ramayan",
    subtitle: "7 Kandas",
    description: "Valmiki's epic — the journey of Rama, the ideal man, and his divine mission.",
    coverGradient: "from-blue-900 via-blue-700 to-blue-500",
    coverEmoji: "🏹",
    chaptersCount: 7,
    chapterLabel: "Kanda",
    href: "/reader/ramayana/1/1",
  },
  {
    id: "mahabharata",
    title: "Mahabharat",
    subtitle: "18 Parvas",
    description: "The world's longest epic — the great war of Dharma between the Pandavas and Kauravas.",
    coverGradient: "from-orange-900 via-orange-700 to-orange-500",
    coverEmoji: "⚔️",
    chaptersCount: 18,
    chapterLabel: "Parva",
    href: "/reader/mahabharata/1/1",
  },
  {
    id: "rig-veda",
    title: "Rig Veda",
    subtitle: "10 Mandalas",
    description: "The oldest of the Vedas — hymns of praise to the gods of the natural world.",
    coverGradient: "from-yellow-900 via-yellow-700 to-yellow-500",
    coverEmoji: "🔥",
    chaptersCount: 10,
    chapterLabel: "Mandala",
    href: "/reader/rig-veda/1/1",
  },
  {
    id: "upanishads",
    title: "Upanishads",
    subtitle: "Major texts",
    description: "The philosophical heart of Vedanta — exploring Brahman, Atman, and ultimate reality.",
    coverGradient: "from-rose-900 via-rose-700 to-rose-500",
    coverEmoji: "🕉️",
    chaptersCount: 10,
    chapterLabel: "Text",
    href: "/reader/upanishads/1/1",
  },
  {
    id: "arthashastra",
    title: "Arthashastra",
    subtitle: "15 Books",
    description: "Kautilya's ancient treatise on statecraft, economic policy, military strategy, and the duties of a king.",
    coverGradient: "from-emerald-900 via-emerald-700 to-emerald-500",
    coverEmoji: "⚖️",
    chaptersCount: 15,
    chapterLabel: "Book",
    href: "/reader/arthashastra/1/1",
  },
  {
    id: "bhagavata-purana",
    title: "Bhagavata Purana",
    subtitle: "12 Skandhas",
    description: "The glory of Vishnu and his avatars — stories of devotion, creation, and the path of bhakti.",
    coverGradient: "from-violet-900 via-violet-700 to-violet-500",
    coverEmoji: "🌺",
    chaptersCount: 12,
    chapterLabel: "Skandha",
    href: "/reader/bhagavata-purana/1/1",
  },
  {
    id: "atharva-veda",
    title: "Atharva Veda",
    subtitle: "20 Kandas",
    description: "The fourth Veda — hymns of healing, protection, and the mysteries of daily life and cosmic order.",
    coverGradient: "from-teal-900 via-teal-700 to-teal-500",
    coverEmoji: "🌿",
    chaptersCount: 20,
    chapterLabel: "Kanda",
    href: "/reader/atharva-veda/1/1",
  },
];

// Chapter verse counts for Bhagavad Gita (1-indexed, index 0 = dummy)
export const GITA_VERSE_COUNTS: number[] = [
  0, 47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78,
];

// The other texts have no source edition yet, so each chapter offers a fixed number of verses
const GENERATED_VERSES_PER_CHAPTER = 30;

export function getVerseCount(scripture: string, chapter: number): number {
  return scripture === "bhagavad-gita" ? (GITA_VERSE_COUNTS[chapter] ?? 0) : GENERATED_VERSES_PER_CHAPTER;
}

export const WEEKLY_WISDOM = [
  "Truth can never be found by one who is devoid of courage.",
  "The soul is never born nor dies at any time.",
  "One who is not disturbed in mind even amidst the threefold miseries can achieve lasting happiness.",
  "The mind is restless and difficult to restrain, but it is subdued by practice.",
  "Let right deeds be thy motive, not the fruit which comes from them.",
];

export const READING_PATH = [
  { id: "rig-veda", label: "Rigveda" },
  { id: "atharva-veda", label: "Atharvaveda" },
  { id: "upanishads", label: "Upanishads" },
  { id: "bhagavad-gita", label: "Bhagavad Gita" },
];
