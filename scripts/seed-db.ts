/**
 * Database Seeder for Nihongo Quest
 * ==================================
 * Imports parsed PDF data into PostgreSQL via Prisma.
 *
 * Prerequisites:
 *   1. PostgreSQL running with DATABASE_URL set in .env
 *   2. Run: npx prisma migrate dev --name init
 *   3. Run: npx tsx scripts/parse-pdfs.ts (generates JSON data)
 *
 * Usage:
 *   npx tsx scripts/seed-db.ts
 */

import * as fs from "fs";
import * as path from "path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DATA_DIR = path.resolve(__dirname, "../data");

interface SourceData {
  title: string;
  fileName: string;
  filePath: string;
  fileType: string;
  level: string;
  category: string;
  description: string;
}

interface CardData {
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

async function main() {
  console.log("🗾 Nihongo Quest — Database Seeder");
  console.log("═══════════════════════════════════════\n");

  // Load parsed data
  const sourcesPath = path.join(DATA_DIR, "parsed-sources.json");
  const cardsPath = path.join(DATA_DIR, "parsed-cards.json");

  if (!fs.existsSync(sourcesPath) || !fs.existsSync(cardsPath)) {
    console.error("❌ Data files not found. Run 'npx tsx scripts/parse-pdfs.ts' first.");
    process.exit(1);
  }

  const sources: SourceData[] = JSON.parse(fs.readFileSync(sourcesPath, "utf-8"));
  const cards: CardData[] = JSON.parse(fs.readFileSync(cardsPath, "utf-8"));

  console.log(`📚 ${sources.length} source materials to import`);
  console.log(`🎴 ${cards.length} flashcards to import\n`);

  // Import source materials
  console.log("Importing source materials...");
  const sourceMap = new Map<string, string>(); // fileName -> id

  for (const source of sources) {
    try {
      const created = await prisma.sourceMaterial.upsert({
        where: { id: source.fileName }, // Use fileName as a lookup
        update: {
          title: source.title,
          filePath: source.filePath,
          fileType: source.fileType,
          level: source.level as any,
          category: source.category as any,
          description: source.description,
        },
        create: {
          title: source.title,
          fileName: source.fileName,
          filePath: source.filePath,
          fileType: source.fileType,
          level: source.level as any,
          category: source.category as any,
          description: source.description,
        },
      });
      sourceMap.set(source.fileName, created.id);
    } catch (error) {
      // If upsert by id fails, try create
      try {
        const created = await prisma.sourceMaterial.create({
          data: {
            title: source.title,
            fileName: source.fileName,
            filePath: source.filePath,
            fileType: source.fileType,
            level: source.level as any,
            category: source.category as any,
            description: source.description,
          },
        });
        sourceMap.set(source.fileName, created.id);
      } catch {
        console.log(`  ⚠ Skipping duplicate: ${source.fileName}`);
      }
    }
  }
  console.log(`  ✓ ${sourceMap.size} sources imported\n`);

  // Import flashcards
  console.log("Importing flashcards...");
  let imported = 0;
  let skipped = 0;

  for (const card of cards) {
    try {
      const sourceId = sourceMap.get(card.sourceFile);

      await prisma.studyCard.create({
        data: {
          level: card.level as any,
          category: card.category as any,
          front: card.front,
          back: card.back,
          kanji: card.kanji,
          hiragana: card.hiragana,
          meaning: card.meaning,
          tags: card.tags,
          sourceId: sourceId || undefined,
          sourcePageNumber: card.sourcePage,
        },
      });
      imported++;
    } catch {
      skipped++;
    }
  }

  console.log(`  ✓ ${imported} cards imported`);
  if (skipped > 0) console.log(`  ⚠ ${skipped} cards skipped (duplicates/errors)`);

  // Also seed some built-in demo data for N5
  console.log("\nSeeding built-in N5 starter cards...");
  const starterCards = [
    // Basic Kanji
    { front: "日", back: "Day / Sun", kanji: "日", hiragana: "にち・ひ", meaning: "Day, Sun", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "月", back: "Moon / Month", kanji: "月", hiragana: "つき・げつ", meaning: "Moon, Month", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "火", back: "Fire", kanji: "火", hiragana: "ひ・か", meaning: "Fire", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "水", back: "Water", kanji: "水", hiragana: "みず・すい", meaning: "Water", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "木", back: "Tree / Wood", kanji: "木", hiragana: "き・もく", meaning: "Tree, Wood", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "金", back: "Gold / Money", kanji: "金", hiragana: "かね・きん", meaning: "Gold, Money, Friday", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "土", back: "Earth / Ground", kanji: "土", hiragana: "つち・ど", meaning: "Earth, Ground, Saturday", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "人", back: "Person", kanji: "人", hiragana: "ひと・じん・にん", meaning: "Person, People", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "大", back: "Big / Large", kanji: "大", hiragana: "おお(きい)・だい", meaning: "Big, Large", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "小", back: "Small / Little", kanji: "小", hiragana: "ちい(さい)・しょう", meaning: "Small, Little", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "山", back: "Mountain", kanji: "山", hiragana: "やま・さん", meaning: "Mountain", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    { front: "川", back: "River", kanji: "川", hiragana: "かわ・がわ", meaning: "River", category: "KANJI", level: "N5", tags: ["kanji", "n5", "basic"] },
    // Basic Vocabulary
    { front: "食べる", back: "To eat", hiragana: "たべる", meaning: "To eat (ichidan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "飲む", back: "To drink", hiragana: "のむ", meaning: "To drink (godan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "行く", back: "To go", hiragana: "いく", meaning: "To go (godan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "来る", back: "To come", hiragana: "くる", meaning: "To come (irregular verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "見る", back: "To see / watch", hiragana: "みる", meaning: "To see, To watch (ichidan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "書く", back: "To write", hiragana: "かく", meaning: "To write (godan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "読む", back: "To read", hiragana: "よむ", meaning: "To read (godan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    { front: "話す", back: "To speak / talk", hiragana: "はなす", meaning: "To speak (godan verb)", category: "VOCABULARY", level: "N5", tags: ["vocabulary", "n5", "verb"] },
    // Basic Grammar
    { front: "〜は〜です", back: "[Topic] is [Noun]", meaning: "Basic identity pattern", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "basic"] },
    { front: "〜を〜ます", back: "[Object] を [Verb]", meaning: "Object marker pattern", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle"] },
    { front: "〜に行きます", back: "Go to [Place]", meaning: "Direction/destination marker", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle"] },
    { front: "〜で〜ます", back: "Do [Action] at [Place]", meaning: "Location of action marker", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle"] },
    { front: "〜から〜まで", back: "From ~ to ~", meaning: "Range/span marker", category: "GRAMMAR", level: "N5", tags: ["grammar", "n5", "particle"] },
  ];

  let starterImported = 0;
  for (const card of starterCards) {
    try {
      await prisma.studyCard.create({ data: card as any });
      starterImported++;
    } catch {
      // Skip duplicates
    }
  }
  console.log(`  ✓ ${starterImported} starter cards seeded\n`);

  console.log("═══════════════════════════════════════");
  console.log("✅ Database seeding complete!");
  console.log(`   Total sources: ${sourceMap.size}`);
  console.log(`   Total cards: ${imported + starterImported}`);

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("❌ Seeding failed:", error);
  await prisma.$disconnect();
  process.exit(1);
});
