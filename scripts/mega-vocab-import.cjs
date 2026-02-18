/**
 * MEGA VOCABULARY IMPORT - Merges ALL vocabulary data sources:
 * 1. Existing StudyCards (9,778) - ALREADY IN DB
 * 2. jlpt_vocab.csv (8,131 vocabulary entries with JLPT levels)
 * 3. wordlist_all.xlsx (4,248 Irodori wordlist entries)
 * 4. Dictionary for Minnano nihongo.xlsx (~1,500 Minna no Nihongo vocab)
 * 
 * Deduplicates by kanji/front field to avoid double counting.
 */

const { PrismaClient } = require('@prisma/client');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();
const BASE = path.resolve(__dirname, '..');

async function main() {
  console.log('============================================');
  console.log('  MEGA VOCABULARY IMPORT - Merging All Sources');
  console.log('============================================\n');

  // Step 1: Get existing vocabulary from DB
  console.log('--- Step 1: Loading existing flashcards ---');
  const existingCards = await prisma.studyCard.findMany({
    where: { category: 'VOCABULARY' },
    select: { front: true, kanji: true, hiragana: true },
  });
  
  // Build dedup set
  const existingFronts = new Set();
  for (const card of existingCards) {
    if (card.front) existingFronts.add(card.front.trim());
    if (card.kanji) existingFronts.add(card.kanji.trim());
  }
  console.log(`  Existing vocabulary cards: ${existingCards.length}`);
  console.log(`  Unique front texts: ${existingFronts.size}`);

  let totalInserted = 0;

  // Step 2: Import from jlpt_vocab.csv
  console.log('\n--- Step 2: Importing jlpt_vocab.csv (8,131 entries) ---');
  const vocabPath = path.join(BASE, '..', 'jlpt_vocab.csv');
  if (fs.existsSync(vocabPath)) {
    const lines = fs.readFileSync(vocabPath, 'utf-8').split('\n');
    const newVocab = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Parse CSV: Original,Furigana,English,JLPT Level
      // Handle quoted fields
      const parts = parseCSVLine(line);
      if (parts.length < 4) continue;
      
      const original = parts[0].trim();
      const furigana = parts[1].trim();
      const english = parts.slice(2, -1).join(',').trim(); // English may contain commas
      const levelStr = parts[parts.length - 1].trim();
      
      const level = levelStr.match(/N[1-5]/) ? levelStr.match(/N[1-5]/)[0] : null;
      if (!level || !original) continue;
      
      // Dedup check
      if (existingFronts.has(original)) continue;
      existingFronts.add(original);
      
      newVocab.push({
        front: original,
        back: english || furigana,
        kanji: hasKanji(original) ? original : null,
        hiragana: furigana || null,
        meaning: english || null,
        level,
        tags: ['jlpt-vocab', level.toLowerCase()],
      });
    }
    
    console.log(`  New unique vocab from jlpt_vocab.csv: ${newVocab.length}`);
    
    // Batch insert
    const batchSize = 100;
    let inserted = 0;
    for (let i = 0; i < newVocab.length; i += batchSize) {
      const batch = newVocab.slice(i, i + batchSize);
      try {
        const result = await prisma.studyCard.createMany({
          data: batch.map(v => ({
            level: v.level,
            category: 'VOCABULARY',
            front: v.front,
            back: v.back,
            kanji: v.kanji,
            hiragana: v.hiragana,
            meaning: v.meaning,
            tags: v.tags,
            difficulty: levelToDifficulty(v.level),
          })),
          skipDuplicates: true,
        });
        inserted += result.count;
      } catch (e) {
        console.error(`  Batch error at ${i}: ${e.message}`);
      }
    }
    console.log(`  Inserted: ${inserted}`);
    totalInserted += inserted;
  } else {
    console.log('  WARNING: jlpt_vocab.csv not found');
  }

  // Step 3: Import from wordlist_all.xlsx
  console.log('\n--- Step 3: Importing wordlist_all.xlsx (4,248 entries) ---');
  const wordlistPath = path.join(BASE, '..', 'wordlist_all.xlsx');
  if (fs.existsSync(wordlistPath)) {
    const wb = XLSX.readFile(wordlistPath);
    const data = XLSX.utils.sheet_to_json(wb.Sheets['wordlist_all'], { header: 1 });
    
    // Headers: 50音順, ことばリスト順, 見出し, 読み, アクセント, ローマ字, 英訳, 品詞, 補足情報, 部, 課, 活動, サブ活動, 再出, 初出箇所, 参考語彙
    const newWords = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length < 7) continue;
      
      const word = String(row[2] || '').trim(); // 見出し
      const reading = String(row[3] || '').trim(); // 読み
      const romaji = String(row[5] || '').trim(); // ローマ字
      const english = String(row[6] || '').trim(); // 英訳
      const partOfSpeech = String(row[7] || '').trim(); // 品詞
      const book = String(row[9] || '').trim(); // 部 (入門, 初級1, 初級2)
      const lesson = row[10]; // 課
      
      if (!word || !english) continue;
      
      // Skip if reappearance
      const isReappearance = String(row[13] || '').includes('再');
      if (isReappearance) continue;
      
      // Dedup
      if (existingFronts.has(word)) continue;
      existingFronts.add(word);
      
      // Map book to JLPT level
      let level = 'N5';
      if (book === '初級1') level = 'N4';
      else if (book === '初級2') level = 'N3';
      else if (book === '入門') level = 'N5';
      
      newWords.push({
        front: word,
        back: english,
        kanji: hasKanji(word) ? word : null,
        hiragana: reading || null,
        romaji: romaji || null,
        meaning: english,
        level,
        tags: ['irodori-wordlist', `lesson-${lesson || ''}`, partOfSpeech].filter(Boolean),
      });
    }
    
    console.log(`  New unique words from wordlist_all: ${newWords.length}`);
    
    // Batch insert
    const batchSize = 100;
    let inserted = 0;
    for (let i = 0; i < newWords.length; i += batchSize) {
      const batch = newWords.slice(i, i + batchSize);
      try {
        const result = await prisma.studyCard.createMany({
          data: batch.map(v => ({
            level: v.level,
            category: 'VOCABULARY',
            front: v.front,
            back: v.back,
            kanji: v.kanji,
            hiragana: v.hiragana,
            romaji: v.romaji,
            meaning: v.meaning,
            tags: v.tags,
            difficulty: levelToDifficulty(v.level),
          })),
          skipDuplicates: true,
        });
        inserted += result.count;
      } catch (e) {
        console.error(`  Batch error at ${i}: ${e.message}`);
      }
    }
    console.log(`  Inserted: ${inserted}`);
    totalInserted += inserted;
  } else {
    console.log('  WARNING: wordlist_all.xlsx not found');
  }

  // Step 4: Import from Minna no Nihongo Dictionary
  console.log('\n--- Step 4: Importing Dictionary for Minnano nihongo.xlsx ---');
  const dictPath = path.join(BASE, '..', 'Study material', 'Dictionary for Minnano nihongo.xlsx');
  if (fs.existsSync(dictPath)) {
    const wb = XLSX.readFile(dictPath);
    const newEntries = [];
    
    // Skip the 索引 sheet, process each kana sheet
    for (const sheetName of wb.SheetNames) {
      if (sheetName === '索引') continue;
      
      const data = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1 });
      // Format: [section, かな, verb_group, 漢字, English, 課]
      
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        if (!row || row.length < 5) continue;
        
        const kana = String(row[1] || '').trim();
        const verbGroup = String(row[2] || '').trim();
        const kanjiForm = String(row[3] || '').trim();
        const english = String(row[4] || '').trim();
        const lesson = row[5];
        
        if (!kana || !english) continue;
        if (kana === '索引に戻る') continue;
        
        const displayWord = kanjiForm || kana;
        
        // Dedup
        if (existingFronts.has(displayWord)) continue;
        if (existingFronts.has(kana)) continue;
        existingFronts.add(displayWord);
        existingFronts.add(kana);
        
        // Minna no Nihongo is generally N5-N4 level
        const lessonNum = parseInt(lesson);
        let level = 'N5';
        if (!isNaN(lessonNum)) {
          if (lessonNum > 25) level = 'N4';
          else level = 'N5';
        }
        
        const tags = ['minna-no-nihongo'];
        if (verbGroup) tags.push(`verb-group-${verbGroup}`);
        if (!isNaN(lessonNum)) tags.push(`minna-L${lessonNum}`);
        
        newEntries.push({
          front: displayWord,
          back: english,
          kanji: hasKanji(displayWord) ? displayWord : null,
          hiragana: kana,
          meaning: english,
          level,
          tags,
        });
      }
    }
    
    console.log(`  New unique entries from Minna dictionary: ${newEntries.length}`);
    
    // Batch insert
    const batchSize = 100;
    let inserted = 0;
    for (let i = 0; i < newEntries.length; i += batchSize) {
      const batch = newEntries.slice(i, i + batchSize);
      try {
        const result = await prisma.studyCard.createMany({
          data: batch.map(v => ({
            level: v.level,
            category: 'VOCABULARY',
            front: v.front,
            back: v.back,
            kanji: v.kanji,
            hiragana: v.hiragana,
            meaning: v.meaning,
            tags: v.tags,
            difficulty: levelToDifficulty(v.level),
          })),
          skipDuplicates: true,
        });
        inserted += result.count;
      } catch (e) {
        console.error(`  Batch error at ${i}: ${e.message}`);
      }
    }
    console.log(`  Inserted: ${inserted}`);
    totalInserted += inserted;
  } else {
    console.log('  WARNING: Dictionary file not found');
  }

  // Step 5: Final statistics
  console.log('\n--- Step 5: Final Statistics ---');
  const totalCards = await prisma.studyCard.count();
  const vocabCards = await prisma.studyCard.count({ where: { category: 'VOCABULARY' } });
  
  const byLevel = {};
  for (const l of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    byLevel[l] = await prisma.studyCard.count({ where: { level: l } });
  }
  
  const byCategory = {};
  for (const c of ['VOCABULARY', 'GRAMMAR', 'KANJI', 'LISTENING']) {
    byCategory[c] = await prisma.studyCard.count({ where: { category: c } });
  }
  
  console.log(`\n  TOTAL FLASHCARDS: ${totalCards}`);
  console.log(`  Vocabulary cards: ${vocabCards}`);
  console.log(`  New cards added this run: ${totalInserted}`);
  console.log(`  By JLPT level: ${JSON.stringify(byLevel)}`);
  console.log(`  By Category: ${JSON.stringify(byCategory)}`);
  
  console.log('\n============================================');
  console.log('  MEGA VOCABULARY IMPORT COMPLETE!');
  console.log('============================================');
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function hasKanji(str) {
  for (const ch of str) {
    const code = ch.charCodeAt(0);
    if (code >= 0x4E00 && code <= 0x9FFF) return true;
  }
  return false;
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
