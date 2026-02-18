// Dynamic JLPT Mock Test Generator
// Generates questions from real kanji, vocabulary, and grammar data
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface GeneratedQuestion {
  id: string;
  section: "vocabulary" | "grammar" | "kanji" | "reading";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// Shuffle array helper
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Pick N random items from array
function pickRandom<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

// JLPT section config per level
const SECTION_CONFIG: Record<string, { vocab: number; kanji: number; grammar: number; reading: number; timeMinutes: number }> = {
  N5: { vocab: 10, kanji: 8, grammar: 10, reading: 2, timeMinutes: 25 },
  N4: { vocab: 10, kanji: 8, grammar: 12, reading: 5, timeMinutes: 30 },
  N3: { vocab: 12, kanji: 10, grammar: 13, reading: 5, timeMinutes: 40 },
  N2: { vocab: 12, kanji: 10, grammar: 15, reading: 8, timeMinutes: 50 },
  N1: { vocab: 15, kanji: 10, grammar: 15, reading: 10, timeMinutes: 60 },
};

export async function GET(request: NextRequest) {
  try {
    const level = request.nextUrl.searchParams.get("level") || "N5";
    const config = SECTION_CONFIG[level] || SECTION_CONFIG.N5;

    // Fetch raw data in parallel
    const [kanjiData, vocabData, grammarData] = await Promise.all([
      prisma.kanji.findMany({
        where: { jlptLevel: level as any },
        select: { character: true, onyomi: true, kunyomi: true, meanings: true, strokeCount: true },
      }),
      prisma.studyCard.findMany({
        where: { level: level as any, category: "VOCABULARY" },
        select: { front: true, back: true, kanji: true, hiragana: true, meaning: true },
        take: 500,
      }),
      prisma.grammarPattern.findMany({
        where: { jlptLevel: level as any },
        select: { pattern: true, exampleSentence: true, translation: true, explanation: true },
      }),
    ]);

    const questions: GeneratedQuestion[] = [];
    let qId = 1;

    // ── KANJI SECTION: "What is the reading/meaning of this kanji?" ──
    if (kanjiData.length >= 4) {
      const kanjiPool = pickRandom(kanjiData, config.kanji);
      for (const k of kanjiPool) {
        const questionType = Math.random() > 0.5 ? "reading" : "meaning";

        if (questionType === "reading" && (k.onyomi.length > 0 || k.kunyomi.length > 0)) {
          const correctReading = k.kunyomi[0] || k.onyomi[0];
          // Pick 3 wrong readings from other kanji
          const wrongPool = kanjiData
            .filter((o) => o.character !== k.character && (o.kunyomi.length > 0 || o.onyomi.length > 0))
            .map((o) => o.kunyomi[0] || o.onyomi[0])
            .filter((r) => r && r !== correctReading);
          const distractors = pickRandom([...new Set(wrongPool)], 3);
          if (distractors.length === 3) {
            const options = shuffle([correctReading, ...distractors]);
            questions.push({
              id: String(qId++),
              section: "kanji",
              question: `「${k.character}」の読み方はどれですか。\nWhat is the reading of 「${k.character}」?`,
              options,
              correctIndex: options.indexOf(correctReading),
              explanation: `${k.character} is read as ${correctReading}. Meanings: ${k.meanings.join(", ") || "N/A"}`,
            });
          }
        } else if (k.meanings.length > 0) {
          const correctMeaning = k.meanings[0];
          const wrongPool = kanjiData
            .filter((o) => o.character !== k.character && o.meanings.length > 0)
            .map((o) => o.meanings[0])
            .filter((m) => m && m !== correctMeaning);
          const distractors = pickRandom([...new Set(wrongPool)], 3);
          if (distractors.length === 3) {
            const options = shuffle([correctMeaning, ...distractors]);
            questions.push({
              id: String(qId++),
              section: "kanji",
              question: `「${k.character}」の意味はどれですか。\nWhat is the meaning of 「${k.character}」?`,
              options,
              correctIndex: options.indexOf(correctMeaning),
              explanation: `${k.character} means "${correctMeaning}". Reading: ${k.kunyomi[0] || k.onyomi[0] || "N/A"}`,
            });
          }
        }
      }
    }

    // ── VOCABULARY SECTION: "What does this word mean?" ──
    if (vocabData.length >= 4) {
      const vocabPool = pickRandom(
        vocabData.filter((v) => v.meaning || v.back),
        config.vocab
      );
      for (const v of vocabPool) {
        const front = v.front || v.kanji || "";
        const correctAnswer = v.meaning || v.back || "";
        if (!front || !correctAnswer) continue;

        const wrongPool = vocabData
          .filter((o) => (o.meaning || o.back) !== correctAnswer && (o.meaning || o.back))
          .map((o) => o.meaning || o.back || "")
          .filter(Boolean);
        const distractors = pickRandom([...new Set(wrongPool)], 3);
        if (distractors.length === 3) {
          const options = shuffle([correctAnswer, ...distractors]);
          questions.push({
            id: String(qId++),
            section: "vocabulary",
            question: `「${front}」の意味はどれですか。\nWhat does「${front}」mean?`,
            options,
            correctIndex: options.indexOf(correctAnswer),
            explanation: `${front}${v.hiragana ? ` (${v.hiragana})` : ""} means "${correctAnswer}".`,
          });
        }
      }
    }

    // ── GRAMMAR SECTION: pattern recognition ──
    if (grammarData.length >= 4) {
      const grammarPool = pickRandom(
        grammarData.filter((g) => g.translation || g.exampleSentence),
        config.grammar
      );
      for (const g of grammarPool) {
        // Type 1: "What does this pattern mean?"
        const correctPattern = g.pattern;
        const correctMeaning = g.translation || g.exampleSentence;

        const wrongPool = grammarData
          .filter((o) => o.pattern !== correctPattern)
          .map((o) => o.translation || o.exampleSentence)
          .filter((m) => m && m !== correctMeaning);
        const distractors = pickRandom([...new Set(wrongPool)], 3);
        if (distractors.length === 3) {
          const options = shuffle([correctMeaning, ...distractors]);
          questions.push({
            id: String(qId++),
            section: "grammar",
            question: `文法「${correctPattern}」の意味はどれですか。\nWhat does the pattern「${correctPattern}」mean?`,
            options,
            correctIndex: options.indexOf(correctMeaning),
            explanation: g.explanation || `${correctPattern} → ${correctMeaning}`,
          });
        }
      }
    }

    // ── READING SECTION: sentence understanding from vocab ──
    if (vocabData.length >= 4) {
      const readingPool = pickRandom(
        vocabData.filter((v) => v.front && v.meaning && v.front.length > 2),
        config.reading
      );
      for (const v of readingPool) {
        const correctAnswer = v.meaning || v.back || "";
        const wrongPool = vocabData
          .filter((o) => (o.meaning || o.back) !== correctAnswer && (o.meaning || o.back))
          .map((o) => o.meaning || o.back || "")
          .filter(Boolean);
        const distractors = pickRandom([...new Set(wrongPool)], 3);
        if (distractors.length === 3) {
          const options = shuffle([correctAnswer, ...distractors]);
          questions.push({
            id: String(qId++),
            section: "reading",
            question: `次の文を読んで、意味を選んでください。\n「${v.front}」`,
            options,
            correctIndex: options.indexOf(correctAnswer),
            explanation: `${v.front}${v.hiragana ? ` (${v.hiragana})` : ""} = "${correctAnswer}"`,
          });
        }
      }
    }

    // Organize by section
    const sectionOrder = ["kanji", "vocabulary", "grammar", "reading"];
    const organized = sectionOrder.flatMap((sec) =>
      questions.filter((q) => q.section === sec)
    );

    // Re-number
    organized.forEach((q, i) => (q.id = String(i + 1)));

    return NextResponse.json({
      success: true,
      level,
      totalQuestions: organized.length,
      timeMinutes: config.timeMinutes,
      sections: {
        kanji: organized.filter((q) => q.section === "kanji").length,
        vocabulary: organized.filter((q) => q.section === "vocabulary").length,
        grammar: organized.filter((q) => q.section === "grammar").length,
        reading: organized.filter((q) => q.section === "reading").length,
      },
      questions: organized,
    });
  } catch (error: any) {
    console.error("Error generating mock test:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
