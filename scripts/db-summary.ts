/**
 * Database Summary Report
 * =======================
 * Shows all flashcard counts by level and category
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📊 Nihongo Quest - Database Summary");
  console.log("═══════════════════════════════════════\n");

  // Total cards
  const totalCards = await prisma.studyCard.count();
  console.log(`Total Flashcards: ${totalCards}\n`);

  // By Level
  console.log("📈 Cards by JLPT Level:");
  const levels = ["N5", "N4", "N3", "N2", "N1"];
  for (const level of levels) {
    const count = await prisma.studyCard.count({ where: { level: level as any } });
    console.log(`   ${level}: ${count.toString().padStart(3)} cards`);
  }

  // By Category
  console.log("\n📚 Cards by Category:");
  const categories = ["KANJI", "VOCABULARY", "GRAMMAR", "LISTENING"];
  for (const category of categories) {
    const count = await prisma.studyCard.count({ where: { category: category as any } });
    console.log(`   ${category.padEnd(11)}: ${count.toString().padStart(3)} cards`);
  }

  // Detailed breakdown
  console.log("\n🔍 Detailed Breakdown:");
  for (const level of levels) {
    console.log(`\n   ${level}:`);
    for (const category of categories) {
      const count = await prisma.studyCard.count({
        where: {
          level: level as any,
          category: category as any,
        },
      });
      if (count > 0) {
        console.log(`      ${category}: ${count}`);
      }
    }
  }

  // Audio exercises
  const audioCount = await prisma.studyCard.count({
    where: {
      audioUrl: { not: null },
    },
  });
  console.log(`\n🎵 Cards with Audio: ${audioCount}`);

  // Source materials
  const sourceCount = await prisma.sourceMaterial.count();
  console.log(`📖 Source Materials: ${sourceCount}\n`);

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("❌ Error:", error);
  await prisma.$disconnect();
  process.exit(1);
});
