/**
 * PDF Parser Script for Nihongo Quest
 * ====================================
 * Extracts text from Japanese study PDFs and structures them
 * into a format ready for database import.
 *
 * Usage:
 *   npx tsx scripts/parse-pdfs.ts
 *
 * Scans ALL PDFs in the workspace and generates:
 *   - data/parsed-cards.json   (flashcard data)
 *   - data/parsed-sources.json (source material catalog)
 */

import * as fs from "fs";
import * as path from "path";
// @ts-ignore
import pdfParse from "pdf-parse";

// ─── Configuration ───────────────────────────────────────────

/** Root directory containing all study materials */
const WORKSPACE_ROOT = path.resolve(__dirname, "../../");

/** Output directory for parsed data */
const OUTPUT_DIR = path.resolve(__dirname, "../data");

/** Map of folder/file patterns to JLPT levels */
const LEVEL_PATTERNS: Record<string, string> = {
  "n5": "N5",
  "n4": "N4",
  "n3": "N3",
  "n2": "N2",
  "n1": "N1",
  "beginner": "N5",
  "初級": "N5",
  "shokyu": "N5",
};

/** Map of folder/file patterns to categories */
const CATEGORY_PATTERNS: Record<string, string> = {
  "kanji": "KANJI",
  "漢字": "KANJI",
  "vocabulary": "VOCABULARY",
  "vocab": "VOCABULARY",
  "語彙": "VOCABULARY",
  "goi": "VOCABULARY",
  "grammar": "GRAMMAR",
  "文法": "GRAMMAR",
  "bunpou": "GRAMMAR",
  "bunpo": "GRAMMAR",
  "reading": "READING",
  "読解": "READING",
  "dokkai": "READING",
  "listening": "LISTENING",
  "聴解": "LISTENING",
  "choukai": "LISTENING",
};

// ─── Types ───────────────────────────────────────────────────

interface SourceMaterial {
  title: string;
  fileName: string;
  filePath: string;
  fileType: string;
  level: string;
  category: string;
  description: string;
}

interface ParsedCard {
  level: string;
  category: string;
  front: string;
  back: string;
  kanji?: string;
  hiragana?: string;
  meaning?: string;
  sourceFile: string;
  sourcePage?: number;
  tags: string[];
}

// ─── Utility Functions ────────────────────────────────────────

function detectLevel(filePath: string): string {
  const lower = filePath.toLowerCase();
  for (const [pattern, level] of Object.entries(LEVEL_PATTERNS)) {
    if (lower.includes(pattern)) return level;
  }
  return "N5"; // Default
}

function detectCategory(filePath: string): string {
  const lower = filePath.toLowerCase();
  for (const [pattern, category] of Object.entries(CATEGORY_PATTERNS)) {
    if (lower.includes(pattern)) return category;
  }
  return "VOCABULARY"; // Default
}

/**
 * Recursively find all PDF files in a directory
 */
function findPDFs(dir: string, results: string[] = []): string[] {
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findPDFs(fullPath, results);
    } else if (entry.name.toLowerCase().endsWith(".pdf")) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Extract text content from a PDF file
 */
async function extractPDFText(filePath: string): Promise<string> {
  try {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return data.text || "";
  } catch (error) {
    console.error(`  ⚠ Failed to parse: ${path.basename(filePath)}`);
    return "";
  }
}

/**
 * Detect if a line contains Japanese characters
 */
function hasJapanese(text: string): boolean {
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text);
}

/**
 * Detect if a string is mostly kanji
 */
function isKanji(text: string): boolean {
  const kanjiCount = (text.match(/[\u4E00-\u9FAF]/g) || []).length;
  return kanjiCount > 0 && kanjiCount / text.length > 0.5;
}

/**
 * Detect if a string is hiragana
 */
function isHiragana(text: string): boolean {
  return /^[\u3040-\u309F\u30FC]+$/.test(text.trim());
}

/**
 * Parse extracted text into flashcard candidates
 * This handles common patterns in Japanese study PDFs:
 *   - Kanji → Reading → Meaning
 *   - Vocabulary lists
 *   - Grammar pattern → explanation
 */
function parseTextToCards(text: string, source: SourceMaterial): ParsedCard[] {
  const cards: ParsedCard[] = [];
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip very short or very long lines
    if (line.length < 2 || line.length > 200) continue;

    // Pattern 1: Kanji character lines (single or few kanji)
    if (source.category === "KANJI" && isKanji(line) && line.length <= 4) {
      const nextLine = lines[i + 1] || "";
      const meaningLine = lines[i + 2] || "";

      cards.push({
        level: source.level,
        category: "KANJI",
        front: line,
        back: isHiragana(nextLine) ? `${nextLine} — ${meaningLine}` : nextLine,
        kanji: line,
        hiragana: isHiragana(nextLine) ? nextLine : undefined,
        meaning: !hasJapanese(meaningLine) ? meaningLine : undefined,
        sourceFile: source.fileName,
        tags: ["kanji", source.level.toLowerCase()],
      });
    }

    // Pattern 2: Lines with Japanese followed by English/meaning in parentheses
    const parenMatch = line.match(/^(.+?)\s*[（(](.+?)[）)]\s*$/);
    if (parenMatch && hasJapanese(parenMatch[1])) {
      cards.push({
        level: source.level,
        category: source.category as ParsedCard["category"],
        front: parenMatch[1].trim(),
        back: parenMatch[2].trim(),
        kanji: isKanji(parenMatch[1]) ? parenMatch[1].trim() : undefined,
        meaning: !hasJapanese(parenMatch[2]) ? parenMatch[2].trim() : undefined,
        sourceFile: source.fileName,
        tags: [source.category.toLowerCase(), source.level.toLowerCase()],
      });
    }

    // Pattern 3: Tab or multiple-space separated (common in vocab lists)
    const tabMatch = line.split(/\t+|\s{3,}/);
    if (tabMatch.length >= 2 && hasJapanese(tabMatch[0])) {
      cards.push({
        level: source.level,
        category: source.category as ParsedCard["category"],
        front: tabMatch[0].trim(),
        back: tabMatch.slice(1).join(" — ").trim(),
        kanji: isKanji(tabMatch[0]) ? tabMatch[0].trim() : undefined,
        meaning: tabMatch.length >= 2 ? tabMatch[tabMatch.length - 1].trim() : undefined,
        sourceFile: source.fileName,
        tags: [source.category.toLowerCase(), source.level.toLowerCase()],
      });
    }

    // Pattern 4: Grammar patterns (〜, ～ markers)
    if (
      source.category === "GRAMMAR" &&
      (line.includes("〜") || line.includes("～") || line.includes("~"))
    ) {
      const nextLine = lines[i + 1] || "";
      cards.push({
        level: source.level,
        category: "GRAMMAR",
        front: line,
        back: nextLine,
        meaning: !hasJapanese(nextLine) ? nextLine : undefined,
        sourceFile: source.fileName,
        tags: ["grammar", source.level.toLowerCase()],
      });
    }
  }

  return cards;
}

// ─── Main Script ─────────────────────────────────────────────

async function main() {
  console.log("🗾 Nihongo Quest PDF Parser");
  console.log("═══════════════════════════════════════\n");

  // Find all PDFs
  const pdfPaths = findPDFs(WORKSPACE_ROOT);
  console.log(`📁 Found ${pdfPaths.length} PDF files\n`);

  // Create output directory
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const allSources: SourceMaterial[] = [];
  const allCards: ParsedCard[] = [];

  for (const pdfPath of pdfPaths) {
    const fileName = path.basename(pdfPath);
    const relativePath = path.relative(WORKSPACE_ROOT, pdfPath);
    const level = detectLevel(relativePath);
    const category = detectCategory(relativePath);

    const source: SourceMaterial = {
      title: fileName.replace(/\.pdf$/i, "").replace(/[-_]/g, " "),
      fileName,
      filePath: relativePath,
      fileType: "pdf",
      level,
      category,
      description: `Extracted from ${relativePath}`,
    };

    console.log(`📄 Parsing: ${fileName}`);
    console.log(`   Level: ${level} | Category: ${category}`);

    const text = await extractPDFText(pdfPath);
    if (text.length > 0) {
      const cards = parseTextToCards(text, source);
      console.log(`   ✓ Extracted ${cards.length} potential flashcards`);
      allCards.push(...cards);
    } else {
      console.log(`   ⚠ No text extracted (may be image-based PDF)`);
    }

    allSources.push(source);
    console.log();
  }

  // Also catalog audio/video files
  const audioExts = [".mp3", ".mp4", ".wav", ".m4a"];
  function findAudio(dir: string, results: string[] = []): string[] {
    if (!fs.existsSync(dir)) return results;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        findAudio(fullPath, results);
      } else if (audioExts.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
        results.push(fullPath);
      }
    }
    return results;
  }

  const audioFiles = findAudio(WORKSPACE_ROOT);
  for (const audioPath of audioFiles) {
    const fileName = path.basename(audioPath);
    const relativePath = path.relative(WORKSPACE_ROOT, audioPath);
    allSources.push({
      title: fileName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      fileName,
      filePath: relativePath,
      fileType: path.extname(audioPath).slice(1),
      level: detectLevel(relativePath),
      category: "LISTENING",
      description: `Audio file: ${relativePath}`,
    });
  }

  // Deduplicate cards (same front+back)
  const seen = new Set<string>();
  const uniqueCards = allCards.filter((card) => {
    const key = `${card.front}|${card.back}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Write output
  const sourcesPath = path.join(OUTPUT_DIR, "parsed-sources.json");
  const cardsPath = path.join(OUTPUT_DIR, "parsed-cards.json");

  fs.writeFileSync(sourcesPath, JSON.stringify(allSources, null, 2), "utf-8");
  fs.writeFileSync(cardsPath, JSON.stringify(uniqueCards, null, 2), "utf-8");

  console.log("═══════════════════════════════════════");
  console.log(`✅ Done!`);
  console.log(`   📚 ${allSources.length} source materials cataloged`);
  console.log(`   🎴 ${uniqueCards.length} unique flashcards extracted`);
  console.log(`   📂 Output: ${OUTPUT_DIR}/`);
  console.log(`      → parsed-sources.json`);
  console.log(`      → parsed-cards.json`);
  console.log();
  console.log(`Next steps:`);
  console.log(`   1. Review the generated JSON files`);
  console.log(`   2. Run 'npx tsx scripts/seed-db.ts' to import into PostgreSQL`);
  console.log(`   3. Start the app: npm run dev`);
}

main().catch(console.error);
