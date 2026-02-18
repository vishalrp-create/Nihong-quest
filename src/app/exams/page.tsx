"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Trophy,
  RotateCcw,
  Loader2,
  BookOpen,
  Languages,
  Pencil,
  Eye,
} from "lucide-react";

interface ExamQuestion {
  id: string;
  section: "kanji" | "vocabulary" | "grammar" | "reading";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ExamData {
  level: string;
  totalQuestions: number;
  timeMinutes: number;
  sections: { kanji: number; vocabulary: number; grammar: number; reading: number };
  questions: ExamQuestion[];
}

type ExamState = "select-level" | "loading" | "intro" | "in-progress" | "review";

const LEVEL_CONFIG = [
  { level: "N5", label: "Beginner", color: "from-green-500 to-emerald-600", border: "border-green-500/40", text: "text-green-400", desc: "Basic kanji, vocabulary & grammar" },
  { level: "N4", label: "Elementary", color: "from-blue-500 to-cyan-600", border: "border-blue-500/40", text: "text-blue-400", desc: "Daily conversation, essential kanji" },
  { level: "N3", label: "Intermediate", color: "from-yellow-500 to-amber-600", border: "border-yellow-500/40", text: "text-yellow-400", desc: "Everyday situations, ~650 kanji" },
  { level: "N2", label: "Upper-Intermediate", color: "from-orange-500 to-red-600", border: "border-orange-500/40", text: "text-orange-400", desc: "Complex reading & professional usage" },
  { level: "N1", label: "Advanced", color: "from-red-500 to-pink-600", border: "border-red-500/40", text: "text-red-400", desc: "Native-level comprehension" },
];

const SECTION_ICONS: Record<string, any> = {
  kanji: Pencil,
  vocabulary: BookOpen,
  grammar: Languages,
  reading: Eye,
};

const SECTION_LABELS: Record<string, string> = {
  kanji: "漢字 Kanji",
  vocabulary: "語彙 Vocabulary",
  grammar: "文法 Grammar",
  reading: "読解 Reading",
};

export default function ExamsPage() {
  const [state, setState] = useState<ExamState>("select-level");
  const [selectedLevel, setSelectedLevel] = useState<string>("N5");
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer
  useEffect(() => {
    if (state === "in-progress" && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            setState("review");
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timerRef.current!);
    }
  }, [state, timeLeft]);

  const loadExam = useCallback(async (level: string) => {
    setState("loading");
    setLoadError(null);
    try {
      const res = await fetch(`/api/mock-test?level=${level}`);
      const data = await res.json();
      if (data.success && data.questions.length > 0) {
        setExamData(data);
        setAnswers(new Array(data.questions.length).fill(null));
        setTimeLeft(data.timeMinutes * 60);
        setCurrentQ(0);
        setState("intro");
      } else {
        setLoadError("Not enough data to generate a test for this level.");
        setState("select-level");
      }
    } catch {
      setLoadError("Failed to load exam. Please try again.");
      setState("select-level");
    }
  }, []);

  const selectAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = optionIndex;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (examData && currentQ < examData.questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      clearInterval(timerRef.current!);
      setState("review");
    }
  };

  const resetExam = () => {
    clearInterval(timerRef.current!);
    setState("select-level");
    setExamData(null);
    setCurrentQ(0);
    setAnswers([]);
    setTimeLeft(0);
  };

  const questions = examData?.questions || [];
  const question = questions[currentQ];
  const score = answers.reduce<number>(
    (acc, ans, i) => acc + (ans === questions[i]?.correctIndex ? 1 : 0),
    0
  );

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  const levelConf = LEVEL_CONFIG.find((l) => l.level === selectedLevel) || LEVEL_CONFIG[0];

  // ── Level Selection ──
  if (state === "select-level") {
    return (
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold">JLPT Mock Test</h1>
          <p className="text-gray-400">
            Dynamically generated from {">"}16,000 study items in your database
          </p>
          {loadError && (
            <p className="text-red-400 text-sm bg-red-500/10 px-4 py-2 rounded-lg inline-block">
              {loadError}
            </p>
          )}
        </div>

        <div className="grid gap-4">
          {LEVEL_CONFIG.map((lc) => (
            <button
              key={lc.level}
              onClick={() => {
                setSelectedLevel(lc.level);
                loadExam(lc.level);
              }}
              className={`bg-gray-900 border ${lc.border} rounded-xl p-6 text-left hover:scale-[1.02] transition-all group`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className={`text-3xl font-black bg-gradient-to-r ${lc.color} bg-clip-text text-transparent`}>
                    {lc.level}
                  </span>
                  <div>
                    <h3 className="font-bold text-lg">{lc.label}</h3>
                    <p className="text-sm text-gray-500">{lc.desc}</p>
                  </div>
                </div>
                <ArrowRight size={20} className="text-gray-600 group-hover:text-white transition-colors" />
              </div>
            </button>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/study"
            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
          >
            ← Back to Study
          </Link>
        </div>
      </div>
    );
  }

  // ── Loading ──
  if (state === "loading") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 space-y-4">
        <Loader2 size={48} className="animate-spin mx-auto text-pink-500" />
        <h2 className="text-2xl font-bold">Generating {selectedLevel} Mock Test...</h2>
        <p className="text-gray-400">Pulling questions from kanji, vocabulary, and grammar databases</p>
      </div>
    );
  }

  // ── Intro ──
  if (state === "intro" && examData) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <button onClick={resetExam} className="text-sm text-gray-500 hover:text-gray-300 flex items-center gap-1">
          <ArrowLeft size={14} /> Choose another level
        </button>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 space-y-6">
          <div className="text-center space-y-4">
            <div className="text-5xl">📝</div>
            <h2 className={`text-3xl font-bold ${levelConf.text}`}>
              {examData.level} Mock Test
            </h2>
            <p className="text-gray-400">
              Questions generated from your study database
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400">Total Questions</p>
              <p className="text-2xl font-bold">{examData.totalQuestions}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400">Time Limit</p>
              <p className="text-2xl font-bold">{examData.timeMinutes} min</p>
            </div>
          </div>

          {/* Section breakdown */}
          <div className="space-y-2">
            <p className="text-sm text-gray-400 font-semibold">Sections:</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(examData.sections).map(([sec, count]) => {
                const Icon = SECTION_ICONS[sec] || BookOpen;
                return (
                  <div key={sec} className="flex items-center gap-2 bg-gray-800/60 rounded-lg px-3 py-2">
                    <Icon size={16} className="text-pink-400" />
                    <span className="text-sm">{SECTION_LABELS[sec]}</span>
                    <span className="text-xs text-gray-500 ml-auto">{count}q</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-400">
            <p className="font-semibold text-gray-300 mb-1">Exam Rules:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Answer all questions within the time limit</li>
              <li>You can navigate between questions freely</li>
              <li>60% or above is a passing score</li>
              <li>Each question is worth 1 point</li>
            </ul>
          </div>

          <button
            onClick={() => setState("in-progress")}
            className={`w-full py-3 bg-gradient-to-r ${levelConf.color} rounded-xl font-bold text-lg hover:opacity-90 transition-all`}
          >
            Start Exam
          </button>
        </div>
      </div>
    );
  }

  // ── Review ──
  if (state === "review" && examData) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 60;

    // Section scores
    const sectionScores = Object.keys(examData.sections).map((sec) => {
      const sectionQs = questions.filter((q) => q.section === sec);
      const sectionCorrect = sectionQs.reduce(
        (acc, q, _i) => {
          const globalIdx = questions.indexOf(q);
          return acc + (answers[globalIdx] === q.correctIndex ? 1 : 0);
        },
        0
      );
      return { section: sec, correct: sectionCorrect, total: sectionQs.length };
    });

    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold">{examData.level} Exam Results</h1>

        <div className={`bg-gray-900 border ${passed ? "border-green-500/30" : "border-red-500/30"} rounded-xl p-8 text-center space-y-4`}>
          <div className="text-5xl">{passed ? "🎉" : "📚"}</div>
          <Trophy size={48} className={`mx-auto ${passed ? "text-yellow-400" : "text-gray-600"}`} />
          <h2 className="text-3xl font-bold">
            {score} / {questions.length}
          </h2>
          <p className="text-xl">{percentage}%</p>
          <p className={`text-lg font-bold ${passed ? "text-green-400" : "text-red-400"}`}>
            {passed ? "PASSED ✓" : "Keep Studying — You'll Get There!"}
          </p>
        </div>

        {/* Section Breakdown */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <h3 className="font-semibold text-lg">Section Breakdown</h3>
          <div className="space-y-3">
            {sectionScores.map(({ section, correct, total }) => {
              const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
              const Icon = SECTION_ICONS[section] || BookOpen;
              return (
                <div key={section} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Icon size={14} className="text-pink-400" />
                      <span>{SECTION_LABELS[section]}</span>
                    </div>
                    <span className={pct >= 60 ? "text-green-400" : "text-red-400"}>
                      {correct}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${pct >= 60 ? "bg-green-500" : "bg-red-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Review Answers</h3>
          {questions.map((q, i) => {
            const userAnswer = answers[i];
            const isCorrect = userAnswer === q.correctIndex;
            return (
              <div key={q.id} className={`bg-gray-900 border ${isCorrect ? "border-green-500/20" : "border-red-500/20"} rounded-xl p-4`}>
                <div className="flex items-start gap-3">
                  {isCorrect ? (
                    <CheckCircle className="text-green-400 mt-1 shrink-0" size={20} />
                  ) : (
                    <XCircle className="text-red-400 mt-1 shrink-0" size={20} />
                  )}
                  <div className="space-y-2 w-full">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="bg-gray-800 px-2 py-0.5 rounded">
                        {SECTION_LABELS[q.section]}
                      </span>
                      <span>Q{i + 1}</span>
                    </div>
                    <p className="font-medium whitespace-pre-line">{q.question}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {q.options.map((opt, j) => (
                        <div
                          key={j}
                          className={`text-sm px-3 py-2 rounded-lg ${
                            j === q.correctIndex
                              ? "bg-green-500/20 text-green-300 border border-green-500/30"
                              : j === userAnswer && !isCorrect
                              ? "bg-red-500/20 text-red-300 border border-red-500/30"
                              : "bg-gray-800 text-gray-400"
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500">{q.explanation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => loadExam(examData.level)}
            className={`flex-1 py-3 bg-gradient-to-r ${levelConf.color} rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2`}
          >
            <RotateCcw size={18} /> New {examData.level} Test
          </button>
          <button
            onClick={resetExam}
            className="flex-1 py-3 bg-gray-800 border border-gray-700 rounded-xl font-bold hover:bg-gray-700 transition-colors"
          >
            Choose Level
          </button>
        </div>
      </div>
    );
  }

  // ── In Progress ──
  if (!question || !examData) return null;

  const currentSection = question.section;
  const SectionIcon = SECTION_ICONS[currentSection] || BookOpen;
  const timeWarning = timeLeft < 120;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className={`text-2xl font-bold ${levelConf.text}`}>{examData.level} Mock Test</h1>
        <div className={`flex items-center gap-2 font-mono ${timeWarning ? "text-red-400 animate-pulse" : "text-gray-400"}`}>
          <Clock size={16} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className={`bg-gradient-to-r ${levelConf.color} h-2 rounded-full transition-all`}
            style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-gray-400 whitespace-nowrap">
          {currentQ + 1}/{questions.length}
        </span>
      </div>

      {/* Question */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <div className="flex items-center gap-1.5 bg-gray-800 px-2 py-1 rounded">
            <SectionIcon size={12} className="text-pink-400" />
            {SECTION_LABELS[currentSection]}
          </div>
          <span>Question {currentQ + 1}</span>
        </div>

        <h2 className="text-xl font-semibold leading-relaxed whitespace-pre-line">
          {question.question}
        </h2>

        <div className="space-y-3">
          {question.options.map((option, i) => (
            <button
              key={i}
              onClick={() => selectAnswer(i)}
              className={`w-full text-left px-5 py-4 rounded-xl border transition-all ${
                answers[currentQ] === i
                  ? "border-pink-500 bg-pink-500/10 text-white"
                  : "border-gray-700 bg-gray-800/50 text-gray-300 hover:border-gray-600 hover:bg-gray-800"
              }`}
            >
              <span className="text-gray-500 mr-3">{String.fromCharCode(65 + i)}.</span>
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
          disabled={currentQ === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-30"
        >
          <ArrowLeft size={16} /> Previous
        </button>
        <button
          onClick={nextQuestion}
          disabled={answers[currentQ] === null}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg bg-gradient-to-r ${levelConf.color} hover:opacity-90 transition-all disabled:opacity-30 font-medium`}
        >
          {currentQ === questions.length - 1 ? "Finish Exam" : "Next"}
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Question navigator */}
      <div className="flex flex-wrap gap-2 justify-center">
        {questions.map((q, i) => (
          <button
            key={i}
            onClick={() => setCurrentQ(i)}
            className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
              i === currentQ
                ? "bg-pink-500 text-white"
                : answers[i] !== null
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-gray-800 text-gray-500"
            }`}
            title={`Q${i + 1} - ${SECTION_LABELS[q.section]}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
