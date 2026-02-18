const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    // Check example words with missing pronunciations
    const kanji = await prisma.kanji.findMany({
      where: { exampleWords: { not: null } },
      select: { character: true, exampleWords: true },
      take: 5
    });
    
    console.log('Sample example words:');
    kanji.forEach(k => {
      console.log(`\n${k.character}:`);
      if (Array.isArray(k.exampleWords)) {
        k.exampleWords.slice(0, 3).forEach(w => {
          console.log(`  ${w.word} - reading: ${w.reading || 'MISSING'}, meaning: ${w.meaning || 'MISSING'}`);
        });
      }
    });
  } finally {
    await prisma.$disconnect();
  }
})();
