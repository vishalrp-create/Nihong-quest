// Fix vocabulary levels based on kanji content
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixVocabularyLevels() {
  console.log('🔧 Fixing Vocabulary-Kanji Level Alignment\n');

  const kanjiRegex = /[\u4E00-\u9FFF]/g;
  const levelMap = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
  const reverseLevelMap = { 5: 'N5', 4: 'N4', 3: 'N3', 2: 'N2', 1: 'N1' };

  // Get all vocabulary with kanji
  const allVocab = await prisma.studyCard.findMany({
    select: {
      id: true,
      level: true,
      kanji: true,
      front: true,
      hiragana: true,
      meaning: true
    }
  });

  console.log(`📊 Processing ${allVocab.length} vocabulary items\n`);

  let updated = 0;
  let noKanji = 0;
  let noChange = 0;
  const updatesByLevel = {};

  for (const vocab of allVocab) {
    const wordText = vocab.kanji || vocab.front || '';
    const kanjiMatch = wordText.match(kanjiRegex);

    if (!kanjiMatch) {
      noKanji++;
      continue;
    }

    const uniqueKanji = [...new Set(kanjiMatch)];

    // Get levels of all kanji
    const kanjiInfo = await Promise.all(
      uniqueKanji.map(k =>
        prisma.kanji.findUnique({
          where: { character: k },
          select: { character: true, jlptLevel: true }
        })
      )
    );

    const kanjiLevels = kanjiInfo.filter(k => k).map(k => k.jlptLevel);

    if (kanjiLevels.length === 0) {
      noKanji++;
      continue;
    }

    // Find most difficult (lowest number = highest difficulty) kanji level
    const maxKanjiLevelNum = Math.min(
      ...kanjiLevels.map(l => levelMap[l] || 6)
    );
    const correctLevel = reverseLevelMap[maxKanjiLevelNum] || vocab.level;

    if (correctLevel !== vocab.level) {
      const key = `${vocab.level} → ${correctLevel}`;
      updatesByLevel[key] = (updatesByLevel[key] || 0) + 1;

      await prisma.studyCard.update({
        where: { id: vocab.id },
        data: { level: correctLevel }
      });
      updated++;
    } else {
      noChange++;
    }
  }

  console.log('✅ Update Complete!\n');
  console.log(`📈 Statistics:`);
  console.log(`   Updated: ${updated} vocabulary items`);
  console.log(`   Unchanged: ${noChange} vocabulary items`);
  console.log(`   No kanji: ${noKanji} items (hiragana/katakana only)\n`);

  console.log('🔄 Level Changes:');
  for (const [change, count] of Object.entries(updatesByLevel).sort()) {
    console.log(`   ${change}: ${count} items`);
  }

  // Get new distribution
  const newDistribution = {};
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    newDistribution[level] = await prisma.studyCard.count({ where: { level } });
  }

  console.log('\n📊 New Vocabulary Distribution:');
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    console.log(`   ${level}: ${newDistribution[level]}`);
  }
  console.log(`   Total: ${Object.values(newDistribution).reduce((a,b) => a+b, 0)}`);

  console.log('\n✨ All vocabulary is now aligned with its kanji levels!');

  await prisma.$disconnect();
}

fixVocabularyLevels().catch(console.error);
