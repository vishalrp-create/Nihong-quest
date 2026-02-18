import Link from "next/link";
import { BookOpen, Pencil, Headphones, Eye, GraduationCap, ArrowLeft } from "lucide-react";

const levelData: Record<string, { label: string; color: string; gradient: string; description: string }> = {
  n5: { label: "N5 — Beginner", color: "text-green-400", gradient: "from-green-500 to-emerald-600", description: "Hiragana, Katakana, ~100 Kanji, basic grammar & vocabulary" },
  n4: { label: "N4 — Elementary", color: "text-blue-400", gradient: "from-blue-500 to-cyan-600", description: "~300 Kanji, daily conversation, Minna no Nihongo content" },
  n3: { label: "N3 — Intermediate", color: "text-yellow-400", gradient: "from-yellow-500 to-amber-600", description: "~650 Kanji, everyday situations, news headlines" },
  n2: { label: "N2 — Upper-Intermediate", color: "text-orange-400", gradient: "from-orange-500 to-red-600", description: "~1,000 Kanji, academic and professional Japanese" },
  n1: { label: "N1 — Advanced", color: "text-red-400", gradient: "from-red-500 to-pink-600", description: "~2,000 Kanji, native-level comprehension" },
};

const categories = [
  { key: "kanji", label: "Kanji 漢字", icon: Pencil, desc: "Characters & readings" },
  { key: "vocabulary", label: "Vocabulary 語彙", icon: BookOpen, desc: "Words & meanings" },
  { key: "grammar", label: "Grammar 文法", icon: GraduationCap, desc: "Sentence patterns" },
  { key: "reading", label: "Reading 読解", icon: Eye, desc: "Passages & comprehension" },
  { key: "listening", label: "Listening 聴解", icon: Headphones, desc: "Audio exercises" },
];

export default async function LevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const info = levelData[level] || levelData.n5;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/study" className="text-sm text-gray-500 hover:text-gray-300 flex items-center gap-1 mb-4">
          <ArrowLeft size={14} /> Back to Study
        </Link>
        <h1 className={`text-4xl font-bold ${info.color}`}>{info.label}</h1>
        <p className="text-gray-400 mt-2">{info.description}</p>
      </div>

      {/* Category Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.key}
            href={`/flashcards?level=${level}&category=${cat.key}`}
            className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-pink-500/30 transition-all hover:scale-[1.02] group"
          >
            <div className="flex items-center gap-3 mb-2">
              <cat.icon size={24} className="text-pink-400 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-bold">{cat.label}</h3>
            </div>
            <p className="text-sm text-gray-400">{cat.desc}</p>
          </Link>
        ))}
      </div>

      {/* Available Source Materials */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Available Materials</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <p className="text-gray-400 text-sm">
            Source materials for {level.toUpperCase()} will appear here once PDFs are parsed and imported.
            Run the PDF parser script to populate the database.
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              href={`/flashcards?level=${level}`}
              className="px-4 py-2 bg-pink-500/20 text-pink-400 rounded-lg text-sm hover:bg-pink-500/30 transition-colors"
            >
              Study Flashcards
            </Link>
            <Link
              href="/exams"
              className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg text-sm hover:bg-gray-700 transition-colors"
            >
              Take Mock Exam
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
