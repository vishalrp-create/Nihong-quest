import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  Headphones,
  Flame,
  BarChart3,
  Brain,
  Target,
  Layers,
  ClipboardCheck,
  PenTool,
  Languages,
  Eye,
} from "lucide-react";

const levels = [
  {
    name: "N5",
    label: "Beginner",
    description: "Hiragana, Katakana, basic Kanji (~100), basic grammar",
    color: "from-green-500 to-emerald-600",
    border: "border-green-500/30",
    items: "2,132 vocab · 244 kanji · 162 grammar",
  },
  {
    name: "N4",
    label: "Elementary",
    description: "Basic conversation, ~300 kanji, daily life topics",
    color: "from-blue-500 to-cyan-600",
    border: "border-blue-500/30",
    items: "2,487 vocab · 409 kanji · 220 grammar",
  },
  {
    name: "N3",
    label: "Intermediate",
    description: "Everyday situations, newspaper headlines, ~650 kanji",
    color: "from-yellow-500 to-amber-600",
    border: "border-yellow-500/30",
    items: "3,375 vocab · 737 kanji · 267 grammar",
  },
  {
    name: "N2",
    label: "Upper-Intermediate",
    description: "News, lectures, complex reading, ~1,000 kanji",
    color: "from-orange-500 to-red-600",
    border: "border-orange-500/30",
    items: "2,117 vocab · 202 kanji · 193 grammar",
  },
  {
    name: "N1",
    label: "Advanced",
    description: "Native-level comprehension, ~2,000 kanji, all grammar",
    color: "from-red-500 to-pink-600",
    border: "border-red-500/30",
    items: "2,957 vocab · 544 kanji · 240 grammar",
  },
];

const features = [
  {
    icon: Brain,
    title: "Spaced Repetition (SRS)",
    description:
      "SM-2 algorithm ensures you review cards at the optimal time for long-term memory.",
  },
  {
    icon: GraduationCap,
    title: "Systematic Kanji Learning",
    description:
      "2,136 kanji with stroke order diagrams — all Jouyou kanji plus Irodori pedagogical progression.",
  },
  {
    icon: Flame,
    title: "Grammar Patterns in Order",
    description:
      "1,082 grammar patterns covering N5 through N1 with Irodori curriculum and JLPT Sensei data.",
  },
  {
    icon: Headphones,
    title: "Listening Practice",
    description:
      "Audio from Minna no Nihongo and JLPT official listening sections.",
  },
  {
    icon: BarChart3,
    title: "Can-Do Competency Tracking",
    description:
      "450 competency-based learning objectives mapped to real-world communication skills.",
  },
  {
    icon: Target,
    title: "Curated Resources",
    description:
      "Handpicked learning resources from the Awesome-Japanese community collection.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="text-center py-16 space-y-6">
        <div className="text-6xl mb-4">🗾</div>
        <h1 className="text-5xl md:text-7xl font-extrabold">
          <span className="bg-gradient-to-r from-pink-400 via-red-400 to-orange-400 bg-clip-text text-transparent">
            Nihongo Quest
          </span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto">
          日本語の旅を始めよう — Master Japanese for the JLPT with systematic curriculum, 
          stroke diagrams, and competency-based learning.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg">
            <span className="text-2xl font-bold text-pink-400">16,736</span>
            <span className="text-xs text-gray-500 ml-2">Learning Items</span>
          </div>
          <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg">
            <span className="text-2xl font-bold text-orange-400">2,136</span>
            <span className="text-xs text-gray-500 ml-2">Kanji with Strokes</span>
          </div>
          <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg">
            <span className="text-2xl font-bold text-red-400">1,082</span>
            <span className="text-xs text-gray-500 ml-2">Grammar Patterns</span>
          </div>
          <div className="px-4 py-2 bg-gray-900 border border-gray-800 rounded-lg">
            <span className="text-2xl font-bold text-purple-400">450</span>
            <span className="text-xs text-gray-500 ml-2">Can-Do Goals</span>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Link
            href="/exams"
            className="px-8 py-3 bg-gradient-to-r from-pink-500 to-red-500 rounded-xl font-bold text-lg hover:from-pink-600 hover:to-red-600 transition-all shadow-lg shadow-pink-500/25"
          >
            Take JLPT Mock Test
          </Link>
          <Link
            href="/study"
            className="px-8 py-3 bg-gray-800 border border-gray-700 rounded-xl font-bold text-lg hover:bg-gray-700 transition-colors"
          >
            Start Studying
          </Link>
        </div>
      </section>

      {/* JLPT Mock Test Banner */}
      <section className="bg-gradient-to-r from-pink-500/10 via-red-500/10 to-orange-500/10 border border-pink-500/20 rounded-2xl p-8">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="text-6xl">📝</div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-2xl font-bold mb-2">JLPT Mock Tests — All Levels</h2>
            <p className="text-gray-400">
              Dynamically generated from 16,700+ study items. Practice with randomized
              kanji, vocabulary, grammar &amp; reading questions. Timed. Scored. Reviewed.
            </p>
          </div>
          <Link
            href="/exams"
            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-red-500 rounded-xl font-bold hover:from-pink-600 hover:to-red-600 transition-all shadow-lg shadow-pink-500/25 whitespace-nowrap"
          >
            Start Mock Test →
          </Link>
        </div>
      </section>

      {/* JLPT Levels */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold flex items-center justify-center gap-2">
            <Layers size={28} />
            Choose Your Level
          </h2>
          <p className="text-gray-400 mt-2">
            Content organized by JLPT level — from beginner to master
          </p>
        </div>
        <div className="grid md:grid-cols-5 gap-4">
          {levels.map((level) => (
            <Link
              key={level.name}
              href={`/study/${level.name.toLowerCase()}`}
              className={`group relative overflow-hidden rounded-xl border ${level.border} bg-gray-900 p-5 hover:scale-105 transition-all duration-300`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${level.color} opacity-5 group-hover:opacity-10 transition-opacity`}
              />
              <div className="relative space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-2xl font-black bg-gradient-to-r ${level.color} bg-clip-text text-transparent`}
                  >
                    {level.name}
                  </span>
                  <span className="text-xs text-gray-500">{level.label}</span>
                </div>
                <p className="text-sm text-gray-400">{level.description}</p>
                <p className="text-xs text-gray-600 pt-1">{level.items}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold flex items-center justify-center gap-2">
            <BookOpen size={28} />
            Features
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3 hover:border-gray-700 transition-colors"
            >
              <feature.icon size={32} className="text-pink-400" />
              <h3 className="text-lg font-bold">{feature.title}</h3>
              <p className="text-sm text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* JLPT Study Paths */}
      <section className="space-y-6">
        <h2 className="text-3xl font-bold text-center">JLPT Study Paths</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { name: "Kanji", icon: PenTool, desc: "2,136 with strokes", href: "/kanji", count: "漢" },
            { name: "Vocabulary", icon: BookOpen, desc: "13,000+ words", href: "/flashcards", count: "語" },
            { name: "Grammar", icon: Languages, desc: "1,082 patterns", href: "/grammar", count: "文" },
            { name: "Reading", icon: Eye, desc: "Comprehension", href: "/flashcards?category=READING", count: "読" },
            { name: "Listening", icon: Headphones, desc: "Audio drills", href: "/listening", count: "聴" },
          ].map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center hover:border-pink-500/30 transition-colors group"
            >
              <cat.icon size={28} className="mx-auto mb-2 text-pink-400 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold">{cat.name}</h3>
              <p className="text-xs text-gray-500 mt-1">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="space-y-6">
        <h2 className="text-3xl font-bold text-center">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "Mock Test", icon: ClipboardCheck, desc: "Timed JLPT exam", href: "/exams" },
            { name: "Flashcards", icon: GraduationCap, desc: "SRS review", href: "/flashcards" },
            { name: "Can-Do Goals", icon: Target, desc: "450 objectives", href: "/cando" },
            { name: "Progress", icon: BarChart3, desc: "Track scores", href: "/progress" },
          ].map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center hover:border-pink-500/30 transition-colors group"
            >
              <cat.icon size={28} className="mx-auto mb-2 text-orange-400 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold">{cat.name}</h3>
              <p className="text-xs text-gray-500">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 pt-8 pb-4 text-center text-gray-600 text-sm">
        <p>Nihongo Quest — Built for JLPT success 🌸</p>
        <p className="mt-1">
          Source content from Minna no Nihongo, Nihongo Soumatome, Speed Master
          &amp; Official JLPT Practice Books
        </p>
      </footer>
    </div>
  );
}
