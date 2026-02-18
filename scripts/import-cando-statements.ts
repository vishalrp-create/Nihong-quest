// Import Irodori Can-Do Statements
// Source: irodori_can-do-jf_can-do_for_life_in_japan.xlsx - 381 competency statements

import { PrismaClient } from '@prisma/client';
import XLSX from 'xlsx';
import fs from 'fs';

const prisma = new PrismaClient();

async function importCanDoStatements() {
  console.log('📚 Starting Irodori Can-Do Statement Import...\n');

  const filePath = 'a:/Target nihongo/irodori_can-do-jf_can-do_for_life_in_japan.xlsx';
  
  if (!fs.existsSync(filePath)) {
    console.error('❌ File not found:', filePath);
    return;
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  console.log(`📄 Processing sheet: ${sheetName}`);
  console.log(`📊 Total rows: ${data.length}\n`);

  // Skip first 3 rows (title, note, headers)
  // Row format: [冊, トピック, 課, 活動番号, 活動タイトル, 技能, Can-do, 生活日本語Can-do, CEFR/分野]
  
  const statements = [];
  let currentBook = null;
  let currentTopic = null;
  let currentLesson = null;

  for (let i = 3; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length < 7) continue;

    const [
      book,              // 冊
      topic,             // トピック
      lesson,            // 課
      activityNum,       // 活動番号
      activityTitle,     // 活動タイトル
      skill,             // 技能 (【話】【聞】【読】【書】)
      canDo,             // Can-do statement
      jfCanDo,           // 生活日本語Can-do
      cefrCategory       // CEFR/分野
    ] = row;

    // Update context
    if (book) currentBook = book;
    if (topic) currentTopic = topic;
    if (lesson) currentLesson = lesson;

    // Skip if no Can-Do statement
    if (!canDo) continue;

    // Parse skill type from 【話】、【聞】、【読】、【書】
    let skillType = 'SPEAKING';
    if (skill) {
      const skillStr = String(skill);
      if (skillStr.includes('話')) skillType = 'SPEAKING';
      else if (skillStr.includes('聞')) skillType = 'LISTENING';
      else if (skillStr.includes('読')) skillType = 'READING';
      else if (skillStr.includes('書')) skillType = 'WRITING';
    }

    // Parse CEFR level from category (e.g., "A1／やりとり（口頭）／暮らす")
    let cefrLevel = 'A1';
    let jfCategory = null;
    if (cefrCategory) {
      const parts = String(cefrCategory).split('／');
      if (parts[0]) {
        cefrLevel = parts[0].trim().toUpperCase();
        // Ensure valid CEFR level
        if (!['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(cefrLevel)) {
          cefrLevel = 'A1';
        }
      }
      jfCategory = parts.slice(1).join('／');
    }

    // Extract JF Can-Do code (e.g., "<129>")
    let jfCanDoCode = null;
    let jfCanDoText = null;
    if (jfCanDo) {
      const jfStr = String(jfCanDo);
      const match = jfStr.match(/<(\d+)>/);
      if (match) {
        jfCanDoCode = `<${match[1]}>`;
        jfCanDoText = jfStr;
      }
    }

    // Parse activityNumber to ensure it's an integer
    let parsedActivityNum = null;
    if (activityNum) {
      const numStr = String(activityNum).replace(/\r|\n/g, '').trim();
      const parsed = parseInt(numStr);
      if (!isNaN(parsed)) {
        parsedActivityNum = parsed;
      }
    }

    statements.push({
      statement: String(canDo).trim(),
      skillType,
      cefrLevel,
      lessonBook: currentBook || '入門',
      topicName: currentTopic,
      lessonTitle: currentLesson,
      activityNumber: parsedActivityNum,
      activityTitle: activityTitle ? String(activityTitle).trim() : null,
      jfCanDoCode,
      jfCanDoText,
      jfCategory,
    });
  }

  console.log(`✅ Processed ${statements.length} Can-Do statements\n`);

  // Determine JLPT level based on lesson book and CEFR level
  const determinJLPTLevel = (book, cefrLevel) => {
    if (cefrLevel === 'A1' || book?.includes('入門')) return 'N5';
    if (cefrLevel === 'A2' || book?.includes('初級1')) return 'N4';
    if (cefrLevel === 'B1' || book?.includes('初級2')) return 'N3';
    if (cefrLevel === 'B2') return 'N2';
    return 'N1';
  };

  // Insert into database
  let successCount = 0;
  let errorCount = 0;

  for (const statementData of statements) {
    try {
      const jlptLevel = determinJLPTLevel(statementData.lessonBook, statementData.cefrLevel);

      await prisma.canDoStatement.create({
        data: {
          statement: statementData.statement,
          statementEn: null, // Can be populated later with translations
          skillType: statementData.skillType,
          cefrLevel: statementData.cefrLevel,
          jlptLevel,
          lessonBook: statementData.lessonBook,
          topicName: statementData.topicName,
          lessonTitle: statementData.lessonTitle,
          activityNumber: statementData.activityNumber,
          activityTitle: statementData.activityTitle,
          jfCanDoCode: statementData.jfCanDoCode,
          jfCanDoText: statementData.jfCanDoText,
          jfCategory: statementData.jfCategory,
        },
      });

      successCount++;
      if (successCount % 25 === 0) {
        console.log(`  ✓ Imported ${successCount} statements...`);
      }
    } catch (error) {
      errorCount++;
      console.error(`  ✗ Error importing statement:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 Import Summary:');
  console.log('='.repeat(50));
  console.log(`✅ Successfully imported: ${successCount} Can-Do statements`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log('='.repeat(50));

  // Show statistics
  const statsByLevel = await prisma.canDoStatement.groupBy({
    by: ['jlptLevel'],
    _count: true,
  });

  console.log('\n📈 Can-Do Statements by JLPT Level:');
  statsByLevel.forEach(stat => {
    console.log(`  ${stat.jlptLevel}: ${stat._count} statements`);
  });

  const statsBySkill = await prisma.canDoStatement.groupBy({
    by: ['skillType'],
    _count: true,
  });

  console.log('\n📚 Can-Do Statements by Skill:');
  statsBySkill.forEach(stat => {
    console.log(`  ${stat.skillType}: ${stat._count} statements`);
  });

  const statsByCEFR = await prisma.canDoStatement.groupBy({
    by: ['cefrLevel'],
    _count: true,
  });

  console.log('\n🌍 Can-Do Statements by CEFR Level:');
  statsByCEFR.forEach(stat => {
    console.log(`  ${stat.cefrLevel}: ${stat._count} statements`);
  });
}

// Run the import
importCanDoStatements()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
