// Import Irodori Grammar Patterns
// Source: sentence_patterns_list.xlsx - 269 grammar patterns in pedagogical order

import { PrismaClient } from '@prisma/client';
import XLSX from 'xlsx';
import fs from 'fs';

const prisma = new PrismaClient();

async function importGrammarPatterns() {
  console.log('📚 Starting Irodori Grammar Pattern Import...\n');

  const filePath = 'a:/Target nihongo/sentence_patterns_list.xlsx';
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ File not found:', filePath);
    return;
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0]; // '★いろどり文法･文型リスト'
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`📄 Processing sheet: ${sheetName}`);
  console.log(`📊 Total rows: ${data.length}\n`);

  // Skip first 3 rows (title, headers, column headers)
  // Row format: [冊, トピック, タイトル, pattern_marker, 文型, 例文, まるごと対応]
  
  const patterns = [];
  let currentBook = null;
  let currentTopic = null;
  let currentTitle = null;
  let orderCounter = 1;

  for (let i = 3; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length < 6) continue;

    const [
      book,           // 冊 (入門/初級1/初級2)
      topic,          // トピック
      title,          // タイトル
      patternMarker,  // ❶, ❷, etc.
      pattern,        // 文型
      example,        // 例文
      marugoto        // まるごと対応
    ] = row;

    // Update context
    if (book) currentBook = book;
    if (topic) currentTopic = topic;
    if (title) currentTitle = title;

    // Skip if no pattern
    if (!pattern) continue;

    patterns.push({
      pattern: String(pattern).trim(),
      patternNumber: patternMarker ? String(patternMarker).trim() : null,
      title: currentTitle,
      exampleSentence: example ? String(example).trim() : '',
      lessonBook: currentBook || '入門',
      topicName: currentTopic,
      lessonTitle: currentTitle,
      orderInLesson: orderCounter++,
      maruguotoMapping: marugoto ? String(marugoto).trim() : null,
      relatedPatterns: [],
    });
  }

  console.log(`✅ Processed ${patterns.length} grammar patterns\n`);

  // Determine JLPT level based on lesson book
  const determinJLPTLevel = (book) => {
    if (!book) return 'N5';
    if (book.includes('入門')) return 'N5';
    if (book.includes('初級1')) return 'N4';
    if (book.includes('初級2')) return 'N3';
    return 'N5';
  };

  // Estimate difficulty based on book and order
  const estimateDifficulty = (book, order) => {
    if (book.includes('入門')) return Math.min(2, Math.ceil(order / 30));
    if (book.includes('初級1')) return Math.min(3, 2 + Math.ceil(order / 40));
    if (book.includes('初級2')) return Math.min(5, 3 + Math.ceil(order / 40));
    return 1;
  };

  // Insert into database
  let successCount = 0;
  let errorCount = 0;

  for (const patternData of patterns) {
    try {
      const jlptLevel = determinJLPTLevel(patternData.lessonBook);
      const difficulty = estimateDifficulty(patternData.lessonBook, patternData.orderInLesson);

      await prisma.grammarPattern.create({
        data: {
          pattern: patternData.pattern,
          patternNumber: patternData.patternNumber,
          title: patternData.title,
          explanation: null, // Can be populated later
          exampleSentence: patternData.exampleSentence,
          translation: null, // Can be populated later
          jlptLevel,
          lessonBook: patternData.lessonBook,
          topicName: patternData.topicName,
          lessonTitle: patternData.lessonTitle,
          orderInLesson: patternData.orderInLesson,
          maruguotoMapping: patternData.maruguotoMapping,
          relatedPatterns: patternData.relatedPatterns,
          difficulty,
        },
      });

      successCount++;
      if (successCount % 25 === 0) {
        console.log(`  ✓ Imported ${successCount} patterns...`);
      }
    } catch (error) {
      errorCount++;
      console.error(`  ✗ Error importing pattern:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 Import Summary:');
  console.log('='.repeat(50));
  console.log(`✅ Successfully imported: ${successCount} grammar patterns`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log('='.repeat(50));

  // Show statistics by level and book
  const statsByLevel = await prisma.grammarPattern.groupBy({
    by: ['jlptLevel'],
    _count: true,
  });

  console.log('\n📈 Grammar Patterns by JLPT Level:');
  statsByLevel.forEach(stat => {
    console.log(`  ${stat.jlptLevel}: ${stat._count} patterns`);
  });

  const statsByBook = await prisma.grammarPattern.groupBy({
    by: ['lessonBook'],
    _count: true,
  });

  console.log('\n📚 Grammar Patterns by Book:');
  statsByBook.forEach(stat => {
    console.log(`  ${stat.lessonBook}: ${stat._count} patterns`);
  });
}

// Run the import
importGrammarPatterns()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
