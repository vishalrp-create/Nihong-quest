// Import Irodori Kanji List
// Source: kanji_list.xlsx - 661 systematically-organized kanji with pedagogical sequence

import { PrismaClient } from '@prisma/client';
import XLSX from 'xlsx';
import fs from 'fs';

const prisma = new PrismaClient();

async function importIrodoriKanji() {
  console.log('📚 Starting Irodori Kanji Import...\n');

  const filePath = 'a:/Target nihongo/kanji_list.xlsx';
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ File not found:', filePath);
    return;
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0]; // '単漢字リスト'
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`📄 Processing sheet: ${sheetName}`);
  console.log(`📊 Total rows: ${data.length}\n`);

  // Skip first 2 rows (title and headers)
  // Row format: [漢字番号, 提出状況, 漢字, 読み方, 単語, 読み, 単語番号, 冊, 課]
  const kanjiMap = new Map(); // Track unique kanji and their data

  for (let i = 2; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length < 9) continue;

    const [
      kanjiNumber,    // 漢字番号
      status,         // 提出状況 (初出/再出)
      character,      // 漢字
      reading,        // 読み方
      exampleWord,    // 単語
      wordReading,    // 読み
      wordNumber,     // 単語番号
      book,           // 冊 (入門/初級1/初級2)
      lesson          // 課
    ] = row;

    if (!character) continue;

    // Build kanji data
    if (!kanjiMap.has(character)) {
      kanjiMap.set(character, {
        character,
        irodoriNumber: kanjiNumber,
        readings: [],
        exampleWords: [],
        firstLesson: status === '初出' ? `${book} 第${lesson}課` : null,
        lessonBook: book,
        lessonNumber: lesson,
      });
    }

    const kanjiData = kanjiMap.get(character);
    
    // Add reading if not already present
    if (reading && !kanjiData.readings.includes(reading)) {
      kanjiData.readings.push(reading);
    }

    // Add example word
    if (exampleWord && wordReading) {
      kanjiData.exampleWords.push({
        word: exampleWord,
        reading: wordReading,
        book: book,
        lesson: lesson
      });
    }

    // Update first lesson if this is the initial appearance
    if (status === '初出' && !kanjiData.firstLesson) {
      kanjiData.firstLesson = `${book} 第${lesson}課`;
    }
  }

  console.log(`✅ Processed ${kanjiMap.size} unique kanji\n`);

  // Determine JLPT level based on lesson book
  const determinJLPTLevel = (book) => {
    if (!book) return 'N5';
    if (book.includes('入門')) return 'N5';
    if (book.includes('初級1')) return 'N4';
    if (book.includes('初級2')) return 'N3';
    return 'N5';
  };

  // Separate readings into onyomi and kunyomi (simplified heuristic)
  const separateReadings = (readings) => {
    const onyomi = [];
    const kunyomi = [];
    
    readings.forEach(reading => {
      // Katakana readings are typically onyomi
      // Hiragana readings are typically kunyomi
      if (/[\u30A0-\u30FF]/.test(reading)) {
        onyomi.push(reading);
      } else {
        kunyomi.push(reading);
      }
    });
    
    return { onyomi, kunyomi };
  };

  // Insert into database
  let successCount = 0;
  let errorCount = 0;

  for (const [character, data] of kanjiMap.entries()) {
    try {
      const { onyomi, kunyomi } = separateReadings(data.readings);
      
      await prisma.kanji.upsert({
        where: { character },
        create: {
          character,
          onyomi,
          kunyomi,
          meanings: [], // Will be populated from other sources
          jlptLevel: determinJLPTLevel(data.lessonBook),
          irodoriNumber: data.irodoriNumber,
          firstLesson: data.firstLesson,
          lessonBook: data.lessonBook,
          lessonNumber: data.lessonNumber,
          exampleWords: data.exampleWords,
          radicals: [],
        },
        update: {
          onyomi,
          kunyomi,
          jlptLevel: determinJLPTLevel(data.lessonBook),
          irodoriNumber: data.irodoriNumber,
          firstLesson: data.firstLesson,
          lessonBook: data.lessonBook,
          lessonNumber: data.lessonNumber,
          exampleWords: data.exampleWords,
        },
      });

      successCount++;
      if (successCount % 50 === 0) {
        console.log(`  ✓ Imported ${successCount} kanji...`);
      }
    } catch (error) {
      errorCount++;
      console.error(`  ✗ Error importing kanji ${character}:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 Import Summary:');
  console.log('='.repeat(50));
  console.log(`✅ Successfully imported: ${successCount} kanji`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log('='.repeat(50));

  // Show statistics by level
  const stats = await prisma.kanji.groupBy({
    by: ['jlptLevel'],
    _count: true,
  });

  console.log('\n📈 Kanji by JLPT Level:');
  stats.forEach(stat => {
    console.log(`  ${stat.jlptLevel}: ${stat._count} kanji`);
  });
}

// Run the import
importIrodoriKanji()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
