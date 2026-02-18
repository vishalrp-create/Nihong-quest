/**
 * MEGA GRAMMAR IMPORT - Merges ALL grammar data sources:
 * 1. Irodori sentence_patterns_list.xlsx (264 patterns) - ALREADY IN DB
 * 2. JLPT Grammar.xlsx (839 patterns across N5-N1!)
 * 
 * Result: ~1,100 grammar patterns covering N5 through N1
 */

const { PrismaClient } = require('@prisma/client');
const XLSX = require('xlsx');
const path = require('path');

const prisma = new PrismaClient();
const BASE = path.resolve(__dirname, '..');

async function main() {
  console.log('============================================');
  console.log('  MEGA GRAMMAR IMPORT - Merging All Sources');
  console.log('============================================\n');

  // Step 1: Load existing grammar from DB
  console.log('--- Step 1: Loading existing grammar patterns ---');
  const existing = await prisma.grammarPattern.findMany();
  console.log(`  Existing patterns in DB: ${existing.length}`);

  // Mark existing patterns with source if not already set
  let marked = 0;
  for (const p of existing) {
    if (!p.source) {
      await prisma.grammarPattern.update({
        where: { id: p.id },
        data: { source: 'irodori' },
      });
      marked++;
    }
  }
  if (marked) console.log(`  Marked ${marked} existing patterns as 'irodori' source`);

  // Build dedup set from existing patterns (normalized)
  const existingPatterns = new Set(
    existing.map(p => normalizePattern(p.pattern))
  );
  console.log(`  Unique normalized patterns in DB: ${existingPatterns.size}`);

  // Step 2: Load JLPT Grammar.xlsx
  console.log('\n--- Step 2: Loading JLPT Grammar.xlsx ---');
  const wb = XLSX.readFile(path.join(BASE, '..', 'JLPT Grammar.xlsx'));
  
  const levelSheets = ['N5', 'N4', 'N3', 'N2', 'N1'];
  const allNewPatterns = [];
  
  for (const level of levelSheets) {
    if (!wb.SheetNames.includes(level)) {
      console.log(`  Sheet ${level} not found, skipping`);
      continue;
    }
    
    const data = XLSX.utils.sheet_to_json(wb.Sheets[level], { header: 1 });
    let count = 0;
    
    for (const row of data) {
      // Format: [number, pattern_japanese, romaji, english_meaning]
      if (!row || row.length < 4) continue;
      
      const num = parseInt(row[0]);
      if (isNaN(num)) continue;
      
      const pattern = String(row[1] || '').trim();
      const romaji = String(row[2] || '').trim();
      const meaning = String(row[3] || '').trim();
      
      if (!pattern || !meaning) continue;
      
      // Check for duplicates
      const normalized = normalizePattern(pattern);
      if (existingPatterns.has(normalized)) {
        continue;
      }
      existingPatterns.add(normalized);
      
      allNewPatterns.push({
        pattern,
        romaji,
        meaning,
        level,
        orderNum: num,
      });
      count++;
    }
    
    console.log(`  ${level}: ${count} new patterns (after dedup)`);
  }
  
  console.log(`  Total new patterns to add: ${allNewPatterns.length}`);

  // Step 3: Insert new grammar patterns
  console.log('\n--- Step 3: Inserting new grammar patterns ---');
  let inserted = 0, errors = 0;
  
  for (const p of allNewPatterns) {
    try {
      await prisma.grammarPattern.create({
        data: {
          pattern: p.pattern,
          patternNumber: String(p.orderNum),
          exampleSentence: p.meaning, // The meaning serves as the description
          translation: p.meaning,
          romaji: p.romaji,
          jlptLevel: p.level,
          lessonBook: `JLPT ${p.level}`,
          orderInLesson: p.orderNum,
          difficulty: levelToDifficulty(p.level),
          source: 'jlpt-sensei',
        },
      });
      inserted++;
    } catch (e) {
      console.error(`  Error inserting "${p.pattern}": ${e.message}`);
      errors++;
    }
  }
  
  console.log(`  Inserted: ${inserted}, Errors: ${errors}`);

  // Step 4: Final statistics
  console.log('\n--- Step 4: Final Statistics ---');
  const total = await prisma.grammarPattern.count();
  
  const byLevel = {};
  for (const l of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    byLevel[l] = await prisma.grammarPattern.count({ where: { jlptLevel: l } });
  }
  
  const bySource = await prisma.$queryRaw`SELECT source, COUNT(*)::int as count FROM "GrammarPattern" GROUP BY source ORDER BY count DESC`;
  
  console.log(`\n  TOTAL GRAMMAR PATTERNS: ${total}`);
  console.log(`  By JLPT level: ${JSON.stringify(byLevel)}`);
  console.log(`  By source:`);
  for (const s of bySource) {
    console.log(`    ${s.source || 'unknown'}: ${s.count}`);
  }
  
  console.log('\n============================================');
  console.log('  MEGA GRAMMAR IMPORT COMPLETE!');
  console.log('============================================');
}

function normalizePattern(pattern) {
  return pattern
    .replace(/[～〜~]/g, '~')
    .replace(/[・、。]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase()
    .trim();
}

function levelToDifficulty(level) {
  switch (level) {
    case 'N5': return 1;
    case 'N4': return 2;
    case 'N3': return 3;
    case 'N2': return 4;
    case 'N1': return 5;
    default: return 3;
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
