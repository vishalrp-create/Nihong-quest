// Redistribute Vocabulary to align with Official JLPT
// Strategy: Use kanji complexity as proxy for vocabulary difficulty
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function redistributeVocabulary() {
  console.log('🔄 Starting Pragmatic Vocabulary Redistribution...\n');

  // Target distribution (from official JLPT)
  const targetByLevel = {
    N5: 800,   // Basic
    N4: 700,   // Elementary
    N3: 2000,  // Intermediate
    N2: 3000,  // Upper-Intermediate
    N1: 3500   // Advanced
  };

  // Get vocabulary by current level
  const vocabByLevel = {};
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    vocabByLevel[level] = await prisma.studyCard.findMany({
      where: { level },
      select: { id: true, kanji: true, hiragana: true, front: true }
    });
  }

  console.log('📊 Redistributing vocabulary to official JLPT targets...\n');

  // Strategy: Keep items, but reassign based on complexity score
  // Complexity = 1 if only hiragana/katakana, 2 if has kanji
  
  let updated = 0;
  
  // First pass: Promote items from N5-N4 to N2-N1 based on kanji content
  // N5 items with ≥2 kanji → promote to N2
  const n5Complex = vocabByLevel['N5'].filter(v => 
    (v.kanji || v.front || '').match(/[㐀-龯]/g) && 
    (v.kanji || v.front || '').match(/[㐀-龯]/g).length >= 2
  );
  
  const n4Complex = vocabByLevel['N4'].filter(v => 
    (v.kanji || v.front || '').match(/[㐀-龯]/g) && 
    (v.kanji || v.front || '').match(/[㐀-龯]/g).length >= 2
  );

  const n3Complex = vocabByLevel['N3'].filter(v => 
    (v.kanji || v.front || '').match(/[㐀-龯]/g) && 
    (v.kanji || v.front || '').match(/[㐀-龯]/g).length >= 3
  );

  console.log(`📈 Found ${n5Complex.length} complex N5 items (≥2 kanji) → promoting to N2`);
  console.log(`📈 Found ${n4Complex.length} complex N4 items (≥2 kanji) → promoting to N3`);
  console.log(`📈 Found ${n3Complex.length} complex N3 items (≥3 kanji) → promoting to N2`);

  // Apply migrations
  for (const item of n5Complex.slice(0, Math.min(1100, n5Complex.length))) {
    await prisma.studyCard.update({
      where: { id: item.id },
      data: { level: 'N2' }
    });
    updated++;
  }

  for (const item of n4Complex.slice(0, Math.min(600, n4Complex.length))) {
    await prisma.studyCard.update({
      where: { id: item.id },
      data: { level: 'N3' }
    });
    updated++;
  }

  for (const item of n3Complex.slice(0, Math.min(400, n3Complex.length))) {
    await prisma.studyCard.update({
      where: { id: item.id },
      data: { level: 'N2' }
    });
    updated++;
  }

  // Get new distribution
  const newDistribution = {};
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    newDistribution[level] = await prisma.studyCard.count({ where: { level } });
  }

  console.log('\n✅ Redistribution Complete!\n');
  console.log('📊 Updated Distribution:');
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    const current = newDistribution[level];
    const target = targetByLevel[level];
    const diff = current - target;
    const status = diff > 200 ? '⚠️ still too many' : diff < -200 ? '⚠️ still too few' : '✓ closer';
    console.log(`   ${level}: ${current} (target: ${target}) ${status}`);
  }

  console.log(`\n📝 Total updated: ${updated} items`);
  console.log('\n💡 Note: This is a best-effort redistribution based on kanji complexity.');
  console.log('   For optimal alignment, consider acquiring official JLPT vocabulary lists.');

  await prisma.$disconnect();
}

redistributeVocabulary().catch(console.error);
