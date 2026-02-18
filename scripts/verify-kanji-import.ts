/**
 * Verify Kanji Import - Check JLPT segmentation
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Verifying Kanji JLPT Segmentation");
  console.log("═══════════════════════════════════════\n");

  // Total kanji
  const totalKanji = await prisma.kanji.count();
  console.log(`📊 Total Kanji in Database: ${totalKanji}\n`);

  // By JLPT Level
  console.log("📈 Kanji by JLPT Level:");
  const levels = ["N5", "N4", "N3", "N2", "N1"];
  
  const levelCounts: any = {};
  let total = 0;
  
  for (const level of levels) {
    const count = await prisma.kanji.count({
      where: { jlptLevel: level as any }
    });
    levelCounts[level] = count;
    total += count;
    console.log(`   ${level}: ${count.toString().padStart(4)} kanji`);
  }

  console.log(`   ────────────────`);
  console.log(`   TOTAL: ${total.toString().padStart(4)} kanji\n`);

  // Sample kanji from each level
  console.log("📚 Sample Kanji from Each Level:\n");
  
  for (const level of levels) {
    const samples = await prisma.kanji.findMany({
      where: { jlptLevel: level as any },
      take: 20,
      select: { character: true, meanings: true, strokeCount: true }
    });
    
    const characters = samples.map(k => k.character).join("");
    console.log(`   ${level}: ${characters}`);
  }

  // Check for missing SVG data
  console.log("\n🖼️  SVG Coverage:");
  const withSvg = await prisma.kanji.count({
    where: { svgPath: { not: null } }
  });
  console.log(`   With SVG: ${withSvg}/${totalKanji} (${((withSvg/totalKanji)*100).toFixed(1)}%)\n`);

  // Check for example words
  console.log("📖 Example Words Coverage:");
  const withExamples = await prisma.kanji.count({
    where: { exampleWords: { not: null } }
  });
  console.log(`   With Examples: ${withExamples}/${totalKanji} (${((withExamples/totalKanji)*100).toFixed(1)}%)\n`);

  // Distribution pie
  console.log("📊 JLPT Distribution Breakdown:");
  for (const level of levels) {
    const count = levelCounts[level];
    const pct = ((count / total) * 100).toFixed(1);
    const bar = "█".repeat(Math.floor((count / total) * 40));
    console.log(`   ${level} │ ${bar} ${pct}%`);
  }

  console.log("\n✅ Verification Complete!");
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("❌ Error:", error);
  await prisma.$disconnect();
  process.exit(1);
});
