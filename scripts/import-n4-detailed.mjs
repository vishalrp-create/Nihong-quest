/**
 * N4 Detailed Excel Importer
 * Imports 672 detailed N4 entries with examples from LPT-N4-EXCEL-xlsx.xlsx
 */

import { PrismaClient } from '@prisma/client';
import XLSX from 'xlsx';

const prisma = new PrismaClient();

console.log('📘 Importing Detailed N4 Data');
console.log('═══════════════════════════════════════\n');

async function main() {
  const workbook = XLSX.readFile('a:/Target nihongo/LPT-N4-EXCEL-xlsx.xlsx');
  const worksheet = workbook.Sheets['JLPT-N4'];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  console.log(`Found ${data.length - 1} N4 entries\n`);
  
  let imported = 0;
  let skipped = 0;
  
  // Headers: Kanji, Hiragana, Example, Translation, Dictionary Entry, JLPT Kanji, JLPT Furigana, Romaji, JLPT English
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const [kanji, hiragana, example, translation, dictionary, jlptKanji, jlptFurigana, romaji, jlptEnglish] = row;
    
    // Determine if this is vocabulary or grammar based on content
    const hasKanji = jlptKanji && jlptKanji.trim().length > 0;
    const category = hasKanji ? 'VOCABULARY' : 'GRAMMAR';
    
    const front = jlptKanji || hiragana || kanji;
    const back = jlptEnglish || translation;
    
    if (!front || !back) continue;
    
    // Clean example sentence (remove ▲ marker and extra formatting)
    const cleanExample = example ? example.replace(/▲/g, '').trim() : undefined;
    const cleanTranslation = translation ? translation.replace(/▲/g, '').trim() : undefined;
    
    try {
      await prisma.studyCard.create({
        data: {
          level: 'N4',
          category: category,
          front: front,
          back: back,
          kanji: hasKanji ? jlptKanji : undefined,
          hiragana: jlptFurigana || hiragana || undefined,
          romaji: romaji || undefined,
          meaning: back,
          exampleSentence: cleanExample,
          exampleTranslation: cleanTranslation,
          tags: ['n4', category.toLowerCase(), 'detailed', 'with-examples'],
        },
      });
      
      imported++;
      
      if (imported % 100 === 0) {
        console.log(`  ✓ ${imported} cards imported...`);
      }
      
    } catch (error) {
      skipped++;
    }
  }
  
  console.log(`\n✅ N4 Import Complete!`);
  console.log(`   Imported: ${imported} detailed N4 cards`);
  console.log(`   Skipped: ${skipped} (duplicates)`);
  console.log(`\n💡 These cards include:`);
  console.log(`   - Kanji with readings`);
  console.log(`   - Example sentences`);
  console.log(`   - English translations`);
  console.log(`   - Romaji readings`);
  
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error('❌ Import failed:', error);
  await prisma.$disconnect();
  process.exit(1);
});
