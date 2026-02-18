import Link from "next/link";
import { BookOpen, Pencil, Headphones, Eye, GraduationCap } from "lucide-react";

const categories = [
  { key: "kanji", label: "Kanji 漢字", icon: Pencil, color: "text-red-400", borderColor: "border-red-500/30", description: "Learn to read and write kanji characters" },
  { key: "vocabulary", label: "Vocabulary 語彙", icon: BookOpen, color: "text-blue-400", borderColor: "border-blue-500/30", description: "Build your Japanese word bank" },
  { key: "grammar", label: "Grammar 文法", icon: GraduationCap, color: "text-green-400", borderColor: "border-green-500/30", description: "Master sentence patterns and conjugations" },
  { key: "reading", label: "Reading 読解", icon: Eye, color: "text-yellow-400", borderColor: "border-yellow-500/30", description: "Practice reading comprehension" },
  { key: "listening", label: "Listening 聴解", icon: Headphones, color: "text-purple-400", borderColor: "border-purple-500/30", description: "Train your ear with audio exercises" },
];

const levels = ["N5", "N4", "N3", "N2", "N1"];

export default function StudyPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl font-bold">Study Dashboard</h1>
        <p className="text-gray-400 mt-2">
          Choose a JLPT level and category to start studying
        </p>
      </div>

      {/* Quick Level Picks */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">JLPT Levels</h2>
        <div className="grid grid-cols-5 gap-3">
          {levels.map((level) => (
            <Link
              key={level}
              href={`/study/${level.toLowerCase()}`}
              className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center hover:border-pink-500/30 transition-colors"
            >
              <span className="text-3xl font-black">{level}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Categories</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.key}
              href={`/flashcards?category=${cat.key}`}
              className={`bg-gray-900 border ${cat.borderColor} rounded-xl p-6 hover:bg-gray-800/50 transition-colors group`}
            >
              <div className="flex items-center gap-3 mb-3">
                <cat.icon size={24} className={cat.color} />
                <h3 className="text-lg font-bold">{cat.label}</h3>
              </div>
              <p className="text-sm text-gray-400">{cat.description}</p>
              <div className="mt-4 flex gap-2 flex-wrap">
                {levels.map((lv) => (
                  <span key={lv} className="text-xs bg-gray-800 px-2 py-1 rounded">
                    {lv}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Study */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Quick Start</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <Link
            href="/flashcards?level=n5&category=kanji"
            className="bg-gradient-to-br from-green-900/30 to-green-800/10 border border-green-500/20 rounded-xl p-6 hover:border-green-500/40 transition-colors"
          >
            <h3 className="font-bold text-green-400">N5 Kanji Flashcards</h3>
            <p className="text-sm text-gray-400 mt-1">Start with the basics — ~100 kanji</p>
          </Link>
          <Link
            href="/flashcards?level=n5&category=vocabulary"
            className="bg-gradient-to-br from-blue-900/30 to-blue-800/10 border border-blue-500/20 rounded-xl p-6 hover:border-blue-500/40 transition-colors"
          >
            <h3 className="font-bold text-blue-400">N5 Vocabulary</h3>
            <p className="text-sm text-gray-400 mt-1">Essential words for beginners</p>
          </Link>
          <Link
            href="/exams"
            className="bg-gradient-to-br from-red-900/30 to-red-800/10 border border-red-500/20 rounded-xl p-6 hover:border-red-500/40 transition-colors"
          >
            <h3 className="font-bold text-red-400">Mock Exam</h3>
            <p className="text-sm text-gray-400 mt-1">Test yourself with official practice questions</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
