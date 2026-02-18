#!/usr/bin/env node
/**
 * CSV Vocabulary Importer
 * Imports 8,131 vocabulary entries from jlpt_vocab.csv
 */

import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'fs';

const prisma = new PrismaClient();

console.log('📚 Importing CSV Vocabulary Data');
console.log('═══════════════════════════════════════\n');

async function main() {
  const csvContent = readFileSync('a:/Target nihongo/jlpt_vocab.csv', 'utf8');
  const lines = csvContent.split('\n').filter(line => line.trim());
  
  // Skip header
  const dataLines = lines.slice(1);
  
  console.log(`Found ${dataLines.length} vocabulary entries\n`);
  
  let imported = 0;
  let skipped = 0;
  let errors = 0;
  
  const levelCounts = { N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };
  
  for (const line of dataLines) {
    // Parse CSV line (handle commas in quotes)
    const matches = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
    if (!matches || matches.length < 4) {
      errors++;
      continue;
    }
    
    const [original, furigana, english, level] = matches.map(m => m.replace(/^"|"$/g, '').trim());
    
    if (!original || !english || !level) {
      errors++;
      continue;
    }
    
    try {
      await prisma.studyCard.create({
        data: {
          level: level,
          category: 'VOCABULARY',
          front: original,
          back: english,
          hiragana: furigana || undefined,
          meaning: english,
          tags: ['vocabulary', level.toLowerCase(), 'csv-import'],
        },
      });
      
      imported++;
      if (levelCounts[level] !== undefined) levelCounts[level]++;
      
      if (imported % 500 === 0) {
        console.log(`  ✓ ${imported} cards imported...`);
      }
    } catch (error) {
      // Duplicate or validation error
      skipped++;
    }
  }
  
  console.log(`\n✅ CSV Import Complete!`);
  console.log(`   Imported: ${imported} cards`);
  console.log(`   Skipped: ${skipped} (duplicates)`);
  console.log(`   Errors: ${errors} (malformed data)`);
  
  console.log(`\n📊 Breakdown by Level:`);
  console.log(`   N5: ${levelCounts.N5} cards`);
  console.log(`   N4: ${levelCounts.N4} cards`);
  console.log(`   N3: ${levelCounts.N3} cards`);
  console.log(`   N2: ${levelCounts.N2} cards`);
  console.log(`   N1: ${levelCounts.N1} cards`);
  
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error('❌ Import failed:', error);
  await prisma.$disconnect();
  process.exit(1);
});
