// JLPT Classifier Utility
// Scores Japanese text difficulty based on kanji JLPT levels from our database

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Cache kanji→level mapping in memory
let kanjiLevelCache: Map<string, string> | null = null;

/**
 * Loads all kanji from DB into a character→JLPT level map.
 * Cached after first call.
 */
export async function loadKanjiLevels(): Promise<Map<string, string>> {
  if (kanjiLevelCache) return kanjiLevelCache;

  const allKanji = await prisma.kanji.findMany({
    select: { character: true, jlptLevel: true },
  });

  kanjiLevelCache = new Map();
  for (const k of allKanji) {
    kanjiLevelCache.set(k.character, k.jlptLevel);
  }
  return kanjiLevelCache;
}

/**
 * Checks if a character is a CJK ideograph (kanji).
 */
function isKanji(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return (
    (code >= 0x4e00 && code <= 0x9faf) || // CJK Unified Ideographs
    (code >= 0x3400 && code <= 0x4dbf) || // CJK Extension A
    (code >= 0xf900 && code <= 0xfaff)    // CJK Compatibility
  );
}

/**
 * Extracts unique kanji characters from text.
 */
export function extractKanji(text: string): string[] {
  return [...new Set([...text].filter(isKanji))];
}

/**
 * Analyzes text difficulty based on kanji JLPT levels.
 * Returns a breakdown of kanji by level plus an overall score.
 */
export async function analyzeTextDifficulty(text: string): Promise<{
  overallLevel: string;
  score: number;
  kanjiCount: number;
  breakdown: Record<string, string[]>;
  unknownKanji: string[];
}> {
  const levels = await loadKanjiLevels();
  const kanji = extractKanji(text);

  const breakdown: Record<string, string[]> = {
    N5: [],
    N4: [],
    N3: [],
    N2: [],
    N1: [],
  };
  const unknownKanji: string[] = [];

  for (const char of kanji) {
    const level = levels.get(char);
    if (level && breakdown[level]) {
      breakdown[level].push(char);
    } else {
      unknownKanji.push(char);
    }
  }

  // Score: weighted average of kanji levels (N5=1, N1=5), unknown=5
  const levelScores: Record<string, number> = {
    N5: 1,
    N4: 2,
    N3: 3,
    N2: 4,
    N1: 5,
  };

  let totalWeight = 0;
  let totalScore = 0;
  for (const [level, chars] of Object.entries(breakdown)) {
    totalWeight += chars.length;
    totalScore += chars.length * levelScores[level];
  }
  // Unknown kanji count as N1+ difficulty
  totalWeight += unknownKanji.length;
  totalScore += unknownKanji.length * 5;

  const avgScore = totalWeight > 0 ? totalScore / totalWeight : 0;

  // Map average score to JLPT level
  let overallLevel = "N5";
  if (avgScore >= 4.5) overallLevel = "N1";
  else if (avgScore >= 3.5) overallLevel = "N2";
  else if (avgScore >= 2.5) overallLevel = "N3";
  else if (avgScore >= 1.5) overallLevel = "N4";

  return {
    overallLevel,
    score: Math.round(avgScore * 10) / 10,
    kanjiCount: kanji.length,
    breakdown,
    unknownKanji,
  };
}

/**
 * Estimates difficulty score (1-5) based on JLPT level string.
 */
export function getDifficultyScore(jlptLevel: string): number {
  const scores: Record<string, number> = {
    N5: 1,
    N4: 2,
    N3: 3,
    N2: 4,
    N1: 5,
  };
  return scores[jlptLevel] ?? 3;
}

/**
 * Suggests study progression based on current level.
 */
export function suggestStudyPath(currentLevel: string): {
  current: string;
  next: string | null;
  recommendedReview: string[];
} {
  const progression = ["N5", "N4", "N3", "N2", "N1"];
  const idx = progression.indexOf(currentLevel);
  return {
    current: currentLevel,
    next: idx >= 0 && idx < progression.length - 1 ? progression[idx + 1] : null,
    recommendedReview: idx > 0 ? [progression[idx - 1]] : [],
  };
}
