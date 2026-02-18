const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

(async () => {
  try {
    // Count kanji per JLPT level
    const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
    
    console.log('📊 JLPT Kanji Distribution in Database:\n');
    console.log('Level | Count | Source Distribution');
    console.log('-----+-------+---------');
    
    const stats = {};
    
    for (const level of levels) {
      const count = await prisma.kanji.count({
        where: { jlptLevel: level }
      });
      
      // Get source breakdown
      const sources = await prisma.kanji.groupBy({
        by: ['source'],
        where: { jlptLevel: level },
        _count: true
      });
      
      const sourceStr = sources
        .map(s => `${s.source || 'unknown'}: ${s._count}`)
        .join(', ');
      
      stats[level] = count;
      console.log(`${level}  | ${String(count).padEnd(5)} | ${sourceStr}`);
    }
    
    const total = Object.values(stats).reduce((a, b) => a + b, 0);
    console.log('-----+-------+---------');
    console.log(`TOTAL| ${total}\n`);
    
    // Check JLPT official numbers
    console.log('📖 Official JLPT Kanji Requirements:');
    console.log('N5: ~103 kanji (basic level)');
    console.log('N4: ~181 kanji (elementary level)');
    console.log('N3: ~330 kanji (intermediate level)');
    console.log('N2: ~1,000 kanji (upper-intermediate)');
    console.log('N1: ~2,136+ kanji (all jouyou kanji)\n');
    
    // Show some N5 examples
    const n5Samples = await prisma.kanji.findMany({
      where: { jlptLevel: 'N5' },
      select: { character: true, meanings: true, source: true },
      take: 10
    });
    
    console.log('Sample N5 Kanji:');
    n5Samples.forEach(k => {
      console.log(`  ${k.character} - ${k.meanings.join('/')} (from: ${k.source})`);
    });
    
  } finally {
    await prisma.$disconnect();
  }
})();
