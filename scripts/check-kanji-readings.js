const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    // Count kanji with empty or missing readings
    const withoutReadings = await prisma.kanji.findMany({
      where: {
        OR: [
          { onyomi: { equals: [] } },
          { kunyomi: { equals: [] } }
        ]
      },
      select: { character: true, onyomi: true, kunyomi: true, meanings: true, jlptLevel: true },
      take: 10
    });
    
    const total = await prisma.kanji.count();
    console.log(`Total kanji: ${total}`);
    console.log(`Kanji with empty onyomi or kunyomi (first 10): ${withoutReadings.length}`);
    console.log('\nExamples:');
    withoutReadings.forEach(k => {
      console.log(`  ${k.character} (${k.jlptLevel}): on=${k.onyomi.length}, kun=${k.kunyomi.length}`);
    });
  } finally {
    await prisma.$disconnect();
  }
})();
