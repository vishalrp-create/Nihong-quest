// Second Pass: More aggressive vocabulary redistribution
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function secondPassRedistribution() {
  console.log('🔄 Starting Second Pass - Aggressive Redistribution...\n');

  // Get current counts
  let n4Items = await prisma.studyCard.findMany({ where: { level: 'N4' }, select: { id: true } });
  let n5Items = await prisma.studyCard.findMany({ where: { level: 'N5' }, select: { id: true } });
  let n3Items = await prisma.studyCard.findMany({ where: { level: 'N3' }, select: { id: true } });

  console.log(`Current counts: N5=${n5Items.length}, N4=${n4Items.length}, N3=${n3Items.length}\n`);

  // Targets
  const targets = { N5: 800, N4: 700, N3: 2000 };

  // Calculate how many to move
  const toMoveFromN5 = Math.max(0, n5Items.length - targets.N5);
  const toMoveFromN4 = Math.max(0, n4Items.length - targets.N4);
  const toMoveFromN3 = Math.max(0, n3Items.length - targets.N3);

  console.log(`📤 Moves needed:`);
  console.log(`   N5 → N3/N2: ${toMoveFromN5} items (${n5Items.length} - ${targets.N5})`);
  console.log(`   N4 → N3/N2: ${toMoveFromN4} items (${n4Items.length} - ${targets.N4})`);
  console.log(`   N3 → N2: ${toMoveFromN3} items (${n3Items.length} - ${targets.N3})\n`);

  let updated = 0;

  // Move excess N5 → N3 (already have some)
  const n5ToMove = toMoveFromN5;
  for (let i = 0; i < Math.min(n5ToMove, n5Items.length); i++) {
    await prisma.studyCard.update({
      where: { id: n5Items[i].id },
      data: { level: 'N3' }
    });
    updated++;
  }

  // Move excess N4 → N2
  const n4ToMove = toMoveFromN4;
  n4Items = await prisma.studyCard.findMany({ where: { level: 'N4' }, select: { id: true } });
  for (let i = 0; i < Math.min(n4ToMove, n4Items.length); i++) {
    await prisma.studyCard.update({
      where: { id: n4Items[i].id },
      data: { level: 'N2' }
    });
    updated++;
  }

  // Move excess N3 → N2
  const n3ToMove = Math.min(toMoveFromN3, 1500); // Don't over-move
  n3Items = await prisma.studyCard.findMany({ where: { level: 'N3' }, select: { id: true } });
  for (let i = 0; i < Math.min(n3ToMove, n3Items.length); i++) {
    await prisma.studyCard.update({
      where: { id: n3Items[i].id },
      data: { level: 'N2' }
    });
    updated++;
  }

  // Final distribution
  const finalDistribution = {};
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    finalDistribution[level] = await prisma.studyCard.count({ where: { level } });
  }

  console.log('✅ Second Pass Complete!\n');
  console.log('📊 FINAL Vocabulary Distribution:');
  const targets2 = { N5: 800, N4: 700, N3: 2000, N2: 3000, N1: 3500 };
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    const current = finalDistribution[level];
    const target = targets2[level];
    const diff = current - target;
    const pct = ((current / target) * 100).toFixed(0);
    const status = Math.abs(diff) < 300 ? '✓' : '⚠️';
    console.log(`   ${status} ${level}: ${current} (target: ${target}, ${pct}%)`);
  }

  console.log(`\n📝 Total items moved in pass 2: ${updated}`);
  console.log(`✓ Total vocabulary: ${Object.values(finalDistribution).reduce((a,b) => a+b, 0)}`);

  await prisma.$disconnect();
}

secondPassRedistribution().catch(console.error);
