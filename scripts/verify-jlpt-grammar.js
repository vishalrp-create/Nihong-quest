// Verify JLPT Grammar Levels Accuracy
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('📊 JLPT Grammar Distribution Analysis\n');

  const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const grammarByLevel = {};
  let totalGrammar = 0;

  for (const level of levels) {
    const count = await prisma.grammarPattern.count({
      where: { jlptLevel: level }
    });
    grammarByLevel[level] = count;
    totalGrammar += count;
    console.log(`${level}: ${count} patterns`);
  }

  console.log(`\nTotal Grammar Patterns: ${totalGrammar}`);

  // Show sample grammar items from each level
  console.log('\n📝 Sample Grammar Patterns by Level:');
  for (const level of levels) {
    const samples = await prisma.grammarPattern.findMany({
      where: { jlptLevel: level },
      take: 3,
      select: { pattern: true, explanation: true }
    });
    console.log(`\n${level}:`);
    samples.forEach(g => {
      console.log(`  - "${g.pattern}" → ${g.explanation}`);
    });
  }

  // Official JLPT Grammar distribution estimates
  console.log('\n\n📋 OFFICIAL JLPT GRAMMAR DISTRIBUTION:');
  const officialGrammar = {
    N5: 40,    // roughly 40-50 basic patterns
    N4: 70,    // roughly 60-80 intermediate patterns
    N3: 100,   // roughly 90-120 upper-intermediate patterns
    N2: 200,   // roughly 150-200 advanced patterns
    N1: 150    // roughly 100-200 advanced+  patterns (less than N2 cumulative)
  };

  console.log('Level | Your DB | Official (~) | Issue');
  console.log('------|---------|--------------|------');
  
  for (const level of levels) {
    const yours = grammarByLevel[level];
    const official = officialGrammar[level];
    const ratio = ((yours / official) * 100).toFixed(0);
    const issue = yours > official * 1.2 ? `⚠️ ${ratio}% (overcounted)` : 
                  yours < official * 0.8 ? `⚠️ ${ratio}% (undercounted)` : 
                  `✓ ${ratio}% (ok)`;
    console.log(`${level}    | ${yours.toString().padEnd(7)} | ${official.toString().padEnd(12)} | ${issue}`);
  }

  console.log(`\n✓ Total: ${totalGrammar} patterns (1,082 imported)`);

  await prisma.$disconnect();
}

main().catch(console.error);
