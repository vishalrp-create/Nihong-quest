// Verify JLPT Reading/Vocabulary Levels Accuracy
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('📊 JLPT Vocabulary Distribution Analysis\n');

  const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const vocabByLevel = {};
  let totalVocab = 0;

  for (const level of levels) {
    const count = await prisma.studyCard.count({
      where: { level }
    });
    vocabByLevel[level] = count;
    totalVocab += count;
    console.log(`${level}: ${count} vocabulary items`);
  }

  console.log(`\nTotal Vocabulary: ${totalVocab}`);

  // Show sample vocabulary from each level
  console.log('\n📝 Sample Vocabulary by Level:');
  for (const level of levels) {
    const samples = await prisma.studyCard.findMany({
      where: { level },
      take: 5,
      select: { 
        kanji: true, 
        hiragana: true, 
        meaning: true,
        front: true 
      }
    });
    console.log(`\n${level}:`);
    samples.forEach(v => {
      const reading = v.hiragana || v.katakana || v.romaji || '(no reading)';
      console.log(`  - "${v.kanji || v.front}" 【${reading}】: ${v.meaning || v.front}`);
    });
  }

  // Official JLPT Vocabulary distribution
  console.log('\n\n📋 OFFICIAL JLPT VOCABULARY DISTRIBUTION:');
  const officialVocab = {
    N5: 800,    // roughly 800-1000 basic vocabulary (cumulative)
    N4: 1500,   // roughly 1500-1800 intermediate (cumulative)
    N3: 3500,   // roughly 3500-4000 upper-intermediate (cumulative)
    N2: 6500,   // roughly 6000-6500 advanced (cumulative)
    N1: 10000   // roughly 9000-10000+ (cumulative)
  };

  console.log('Level | Your DB | Official (~) | Issue');
  console.log('------|---------|--------------|------');
  
  let cumulativeYours = 0;
  let cumulativeOfficial = 0;
  for (const level of levels) {
    const yourLevel = vocabByLevel[level];
    cumulativeYours += yourLevel;
    const officialCum = officialVocab[level];
    cumulativeOfficial += officialCum;
    
    const ratio = officialCum > 0 ? ((yourLevel / (officialCum - cumulativeOfficial + yourLevel)) * 100).toFixed(0) : 0;
    const issue = yourLevel > officialCum * 1.2 ? `⚠️ Too many` : 
                  yourLevel < officialCum * 0.5 ? `⚠️ Too few` : 
                  `✓ Reasonable`;
    console.log(`${level}    | ${yourLevel.toString().padEnd(7)} | ~${officialCum.toString().padEnd(11)} | ${issue}`);
  }

  console.log(`\n✓ Total: ${totalVocab} vocabulary items (13,068 imported)`);

  await prisma.$disconnect();
}

main().catch(console.error);
