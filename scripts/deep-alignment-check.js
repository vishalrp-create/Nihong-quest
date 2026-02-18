// Deep analysis of vocabulary-kanji alignment
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function deepAnalysis() {
  console.log('🔍 Deep Kanji-Vocabulary Alignment Analysis\n');

  // Get sample vocabulary from each level
  const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const kanjiRegex = /[\u4E00-\u9FFF]/g;

  for (const level of levels) {
    console.log(`\n📚 ${level} Vocabulary Sample:\n`);

    const samples = await prisma.studyCard.findMany({
      where: { level },
      select: {
        id: true,
        level: true,
        kanji: true,
        front: true,
        hiragana: true,
        meaning: true
      },
      take: 5
    });

    for (const sample of samples) {
      const wordText = sample.kanji || sample.front || '?';
      const kanjiMatch = wordText.match(kanjiRegex);

      if (!kanjiMatch) {
        console.log(`  "${wordText}" - NO KANJI`);
        continue;
      }

      const uniqueKanji = [...new Set(kanjiMatch)];
      const kanjiInfo = await Promise.all(
        uniqueKanji.map(k =>
          prisma.kanji.findUnique({
            where: { character: k },
            select: { character: true, jlptLevel: true }
          })
        )
      );

      const kanjiDetailStr = kanjiInfo
        .filter(k => k)
        .map(k => `${k.character}(${k.jlptLevel})`)
        .join(', ');

      const kanjiLevels = kanjiInfo.filter(k => k).map(k => k.jlptLevel);
      const maxKanjiLevelNum = Math.min(
        ...kanjiLevels.map(l => ({ N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }[l] || 6))
      );
      const maxKanjiLevel = Object.keys({ N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }).find(
        k => ({ N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }[k] === maxKanjiLevelNum)
      );

      const vocabLevelNum = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }[level];
      const match = maxKanjiLevelNum === vocabLevelNum ? '✓' : '⚠️';

      console.log(`  ${match} "${wordText}" 【${sample.hiragana}】`);
      console.log(`     Vocab: ${level}, Kanji: ${kanjiDetailStr}`);
      if (sample.meaning) console.log(`     Meaning: ${sample.meaning}`);
    }
  }

  console.log('\n\n💡 Analysis Complete');
  console.log('If you see ⚠️ marks, those vocabulary items have kanji from different JLPT levels.');

  await prisma.$disconnect();
}

deepAnalysis().catch(console.error);
