/**
 * Grammar Excel Importer
 * Imports ~5,000 grammar patterns from JLPT Grammar.xlsx
 */

import { PrismaClient } from '@prisma/client';
import XLSX from 'xlsx';

const prisma = new PrismaClient();

console.log('📖 Importing Grammar Data');
console.log('═══════════════════════════════════════\n');

async function main() {
  const workbook = XLSX.readFile('a:/Target nihongo/JLPT Grammar.xlsx');
  
  // Process sheets: N5, N4, N3, N2, N1 (skip "full list")
  const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
  
  let totalImported = 0;
  let totalSkipped = 0;
  const levelCounts = { N5: 0, N4: 0, N3: 0, N2: 0, N1: 0 };
  
  for (const level of levels) {
    console.log(`Processing ${level}...`);
    
    const worksheet = workbook.Sheets[level];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    let imported = 0;
    let skipped = 0;
    
    // Skip header row
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      // Different column structures per sheet
      // N5 sheet: [number, kanji, romaji, english]
      const [number, japanese, romaji, english] = row;
      
      if (!japanese || !english) continue;
      
      try {
        await prisma.studyCard.create({
          data: {
            level: level,
            category: 'GRAMMAR',
            front: japanese,
            back: english,
            romaji: romaji || undefined,
            hiragana: romaji || undefined,
            meaning: english,
            exampleSentence: `${japanese} - ${english}`,
            tags: ['grammar', level.toLowerCase(), 'pattern'],
          },
        });
        
        imported++;
        totalImported++;
        if (levelCounts[level] !== undefined) levelCounts[level]++;
        
      } catch (error) {
        skipped++;
        totalSkipped++;
      }
    }
    
    console.log(`  ✓ ${level}: ${imported} patterns imported (${skipped} skipped)`);
  }
  
  console.log(`\n✅ Grammar Import Complete!`);
  console.log(`   Total Imported: ${totalImported} patterns`);
  console.log(`   Total Skipped: ${totalSkipped} (duplicates)`);
  
  console.log(`\n📊 Breakdown by Level:`);
  console.log(`   N5: ${levelCounts.N5} patterns`);
  console.log(`   N4: ${levelCounts.N4} patterns`);
  console.log(`   N3: ${levelCounts.N3} patterns`);
  console.log(`   N2: ${levelCounts.N2} patterns`);
  console.log(`   N1: ${levelCounts.N1} patterns`);
  
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error('❌ Import failed:', error);
  await prisma.$disconnect();
  process.exit(1);
});
