// Check for kanji-vocabulary level mismatch
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkKanjiMismatch() {
  console.log('🔍 Analyzing Kanji-Vocabulary Level Alignment...\n');

  // Get all vocabulary with kanji
  const vocabItems = await prisma.studyCard.findMany({
    where: {
      OR: [
        { kanji: { not: null } },
        { front: { not: '' } }
      ]
    },
    select: {
      id: true,
      level: true,
      kanji: true,
      front: true,
      hiragana: true,
      meaning: true
    },
    take: 100  // Sample first 100 for analysis
  });

  console.log(`📊 Analyzing ${vocabItems.length} sample vocabulary items\n`);

  // Extract kanji from vocabulary
  const kanjiRegex = /[\u4E00-\u9FFF]/g;
  let mismatches = 0;
  const mismatchExamples = [];

  for (const vocab of vocabItems) {
    const wordText = vocab.kanji || vocab.front || '';
    const kanjiMatch = wordText.match(kanjiRegex);
    
    if (!kanjiMatch) continue;

    // Get levels of all kanji in this word
    const kanjiList = [...new Set(kanjiMatch)]; // unique kanji
    
    const kanjiLevels = await Promise.all(
      kanjiList.map(k => 
        prisma.kanji.findUnique({ 
          where: { character: k },
          select: { character: true, jlptLevel: true }
        })
      )
    );

    const levels = kanjiLevels.filter(k => k).map(k => k.jlptLevel);
    
    if (levels.length === 0) continue;

    // Check if all kanji are at or below vocab level
    const maxKanjiLevel = levels.reduce((max, level) => {
      const levelMap = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
      return Math.min(max, levelMap[level] || 5);
    }, 5);

    const vocabLevelNum = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }[vocab.level];

    if (maxKanjiLevel < vocabLevelNum) {
      mismatches++;
      if (mismatchExamples.length < 10) {
        mismatchExamples.push({
          vocab: wordText,
          vocabLevel: vocab.level,
          kanji: kanjiList.map((k, i) => `${k}(${levels[i]})`).join(', '),
          maxKanjiLevel: Object.keys({ N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }).find(k => ({ N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 }[k] === maxKanjiLevel))
        });
      }
    }
  }

  console.log(`⚠️  Found ${mismatches} mismatches in sample\n`);
  
  if (mismatchExamples.length > 0) {
    console.log('📋 Examples of mismatched vocabulary:\n');
    for (const ex of mismatchExamples) {
      console.log(`  "${ex.vocab}"`);
      console.log(`    Vocab level: ${ex.vocabLevel}, Max kanji level: ${ex.maxKanjiLevel}`);
      console.log(`    Kanji: ${ex.kanji}\n`);
    }
  }

  console.log(`\n💡 This suggests vocabulary items need to be aligned with their kanji levels.`);
  console.log(`⚡ Would you like me to create a script to fix all mismatches?`);

  await prisma.$disconnect();
}

checkKanjiMismatch().catch(console.error);
