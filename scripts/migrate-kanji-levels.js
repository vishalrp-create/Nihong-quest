// Migrate Kanji to Official JLPT Levels
const { PrismaClient } = require('@prisma/client');
const { officialJLPTKanjiByLevel } = require('./official-jlpt-kanjilist');

const prisma = new PrismaClient();

async function migrateKanjiLevels() {
  console.log('🔄 Starting Official JLPT Kanji Level Migration...\n');

  // Create reverse lookup map
  const kanjiToLevel = {};
  for (const [level, kanjiList] of Object.entries(officialJLPTKanjiByLevel)) {
    for (const kanji of kanjiList) {
      kanjiToLevel[kanji] = level;
    }
  }

  console.log(`📋 Official JLPT Kanji Database: ${Object.keys(kanjiToLevel).length} kanji mapped\n`);

  // Get all kanji from database
  const allKanji = await prisma.kanji.findMany({
    select: { id: true, character: true, jlptLevel: true }
  });

  console.log(`📊 Database contains: ${allKanji.length} kanji\n`);

  // Track changes
  let updated = 0;
  let noMatch = 0;
  const levelChanges = {};

  // Update kanji levels
  for (const kanji of allKanji) {
    const officialLevel = kanjiToLevel[kanji.character];
    
    if (!officialLevel) {
      noMatch++;
      continue;
    }

    if (kanji.jlptLevel !== officialLevel) {
      const key = `${kanji.jlptLevel} → ${officialLevel}`;
      levelChanges[key] = (levelChanges[key] || 0) + 1;

      await prisma.kanji.update({
        where: { id: kanji.id },
        data: { jlptLevel: officialLevel }
      });
      updated++;
    }
  }

  // Get new distribution
  const newDistribution = {
    N5: await prisma.kanji.count({ where: { jlptLevel: 'N5' } }),
    N4: await prisma.kanji.count({ where: { jlptLevel: 'N4' } }),
    N3: await prisma.kanji.count({ where: { jlptLevel:'N3' } }),
    N2: await prisma.kanji.count({ where: { jlptLevel: 'N2' } }),
    N1: await prisma.kanji.count({ where: { jlptLevel: 'N1' } })
  };

  console.log('✅ Migration Complete!\n');
  console.log(`📈 Updated: ${updated} kanji`);
  console.log(`⚠️  No match found: ${noMatch} kanji (will keep current level)\n`);

  console.log('🔄 Level Changes:');
  for (const [change, count] of Object.entries(levelChanges).sort()) {
    console.log(`   ${change}: ${count} kanji`);
  }

  console.log('\n📊 NEW JLPT Distribution:');
  console.log(`N5: ${newDistribution.N5}`);
  console.log(`N4: ${newDistribution.N4}`);
  console.log(`N3: ${newDistribution.N3}`);
  console.log(`N2: ${newDistribution.N2}`);
  console.log(`N1: ${newDistribution.N1}`);
  console.log(`Total: ${Object.values(newDistribution).reduce((a, b) => a + b, 0)}`);

  await prisma.$disconnect();
}

migrateKanjiLevels().catch(console.error);
