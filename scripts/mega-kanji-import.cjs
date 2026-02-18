/**
 * MEGA KANJI IMPORT - Merges ALL kanji data sources:
 * 1. Irodori kanji_list.xlsx (429 kanji, pedagogical data) - ALREADY IN DB
 * 2. nihongo-master/jouyou-kanji.csv (2,136 kanji, meanings, readings)
 * 3. nihongo-master/jouyou-stroke-count.csv (stroke counts)
 * 4. nihongo-master/jouyou-kanji-with-words.csv (example words)
 * 5. nihongo-master/components-kc.csv (kanji → component mapping)
 * 6. nihongo-master/kanji-radicals.csv (radical definitions)
 * 7. jlpt_vocab.csv (JLPT level inference from vocab)
 * 8. KanjiVG SVGs (stroke diagrams - 6,699 available)
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const BASE = path.resolve(__dirname, '..');
const NIHONGO_MASTER = path.resolve(BASE, '..', 'nihongo-master', 'nihongo-master', 'data');
const KANJIVG_SOURCE = path.resolve(NIHONGO_MASTER, 'kanjivg');
const KANJIVG_PUBLIC = path.resolve(BASE, 'public', 'kanjivg');
const JLPT_VOCAB = path.resolve(BASE, '..', 'jlpt_vocab.csv');

// ─── Parse CSV helpers ───────────────────────────────────────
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
      result.push(current);
      current = '';
    }
  }
  result.push(current);
  return result;
}

// Simple space-delimited CSV parser for jouyou-kanji.csv format
// Format: "kanji meaning reading1/reading2"
function parseJouyouLine(line) {
  line = line.trim();
  if (!line) return null;
  
  // Handle quoted meanings: 一 "not clear" ai
  let kanji, meaning, readings;
  
  if (line.includes('"')) {
    // Format: kanji "multi word meaning" readings
    const match = line.match(/^(\S+)\s+"([^"]+)"\s+(.+)$/);
    if (match) {
      kanji = match[1];
      meaning = match[2];
      readings = match[3];
    } else {
      // Fallback
      const parts = line.split(/\s+/);
      kanji = parts[0];
      meaning = parts.slice(1, -1).join(' ').replace(/"/g, '');
      readings = parts[parts.length - 1];
    }
  } else {
    // Format: kanji meaning readings
    const parts = line.split(/\s+/);
    kanji = parts[0];
    meaning = parts[1] || '';
    readings = parts[2] || '';
  }
  
  return { kanji, meaning, readings: readings.split('/').filter(Boolean) };
}

// ─── JLPT Level inference from kanji in vocabulary ────────────
function buildKanjiJLPTMap(vocabPath) {
  console.log('  Building JLPT level map from jlpt_vocab.csv...');
  const kanjiLevels = new Map(); // kanji → Set of levels seen
  
  if (!fs.existsSync(vocabPath)) {
    console.log('  WARNING: jlpt_vocab.csv not found, will use heuristic mapping');
    return kanjiLevels;
  }
  
  const lines = fs.readFileSync(vocabPath, 'utf-8').split('\n');
  // Header: Original,Furigana,English,JLPT Level
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',');
    const word = parts[0];
    const levelStr = parts[parts.length - 1].trim();
    const level = levelStr.match(/N[1-5]/) ? levelStr.match(/N[1-5]/)[0] : null;
    if (!level || !word) continue;
    
    // Extract kanji characters from the word
    for (const ch of word) {
      if (isKanji(ch)) {
        if (!kanjiLevels.has(ch)) kanjiLevels.set(ch, new Set());
        kanjiLevels.get(ch).add(level);
      }
    }
  }
  
  console.log(`  Mapped ${kanjiLevels.size} unique kanji to JLPT levels from vocab`);
  return kanjiLevels;
}

function isKanji(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 0x4E00 && code <= 0x9FFF) ||   // CJK Unified
         (code >= 0x3400 && code <= 0x4DBF) ||   // CJK Extension A
         (code >= 0xF900 && code <= 0xFAFF);     // CJK Compatibility
}

// Determine best JLPT level for a kanji
function getBestJLPTLevel(kanjiChar, vocabMap) {
  if (vocabMap.has(kanjiChar)) {
    const levels = vocabMap.get(kanjiChar);
    // Return the easiest (highest N number = easiest)
    for (const l of ['N5', 'N4', 'N3', 'N2', 'N1']) {
      if (levels.has(l)) return l;
    }
  }
  return null; // Will be set to N1 as default for unlabeled jouyou kanji
}

// ─── Load jouyou kanji data ──────────────────────────────────
function loadJouyouKanji() {
  console.log('  Loading jouyou-kanji.csv (2,136 kanji)...');
  const lines = fs.readFileSync(path.join(NIHONGO_MASTER, 'jouyou-kanji.csv'), 'utf-8').split('\n');
  const kanji = new Map();
  
  for (const line of lines) {
    const parsed = parseJouyouLine(line);
    if (!parsed || !parsed.kanji) continue;
    
    // Split readings into onyomi (katakana-style) and kunyomi (hiragana-style)
    const onyomi = [];
    const kunyomi = [];
    for (const r of parsed.readings) {
      // Readings with hyphens or containing hiragana-range chars
      // In this file, readings are in romaji. We'll classify based on convention:
      // Traditional: capitalize for onyomi but this file uses lowercase romaji only
      // We'll store them all as readings and let the enrichment split them
      if (r.includes('-') || r.includes("'")) {
        kunyomi.push(r);
      } else {
        onyomi.push(r);
      }
    }
    
    kanji.set(parsed.kanji, {
      character: parsed.kanji,
      meanings: [parsed.meaning],
      onyomi,
      kunyomi,
    });
  }
  
  console.log(`  Loaded ${kanji.size} jouyou kanji`);
  return kanji;
}

// ─── Load stroke counts ──────────────────────────────────────
function loadStrokeCounts() {
  console.log('  Loading jouyou-stroke-count.csv...');
  const lines = fs.readFileSync(path.join(NIHONGO_MASTER, 'jouyou-stroke-count.csv'), 'utf-8').split('\n');
  const strokeMap = new Map();
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const commaIdx = trimmed.lastIndexOf(',');
    if (commaIdx === -1) continue;
    const kanji = trimmed.substring(0, commaIdx);
    const count = parseInt(trimmed.substring(commaIdx + 1));
    if (kanji && !isNaN(count)) {
      strokeMap.set(kanji, count);
    }
  }
  
  console.log(`  Loaded ${strokeMap.size} stroke counts`);
  return strokeMap;
}

// ─── Load example words ──────────────────────────────────────
function loadExampleWords() {
  console.log('  Loading jouyou-kanji-with-words.csv...');
  const content = fs.readFileSync(path.join(NIHONGO_MASTER, 'jouyou-kanji-with-words.csv'), 'utf-8');
  const wordsMap = new Map();
  
  // Format: kanji meaning readings "word1 - reading1 - meaning1\nword2 - reading2 - meaning2"
  const lines = content.split('\n');
  let currentKanji = null;
  let currentWords = [];
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Check if this is a new kanji entry (starts with a kanji char followed by space + meaning)
    if (isKanji(trimmed[0]) && trimmed.length > 1 && trimmed[1] === ' ') {
      // Save previous
      if (currentKanji) {
        wordsMap.set(currentKanji, currentWords);
      }
      
      // Parse kanji line
      const match = trimmed.match(/^(\S+)\s+(?:"([^"]+)"|(\S+))\s+(\S+)\s+"?(.+?)[""]?\s*$/s);
      if (match) {
        currentKanji = match[1];
        const wordsStr = match[5] || '';
        currentWords = parseExampleWordsString(wordsStr);
      } else {
        // Simple format
        const parts = trimmed.split(/\s+/);
        currentKanji = parts[0];
        currentWords = [];
      }
    } else if (currentKanji) {
      // Continuation of example words
      const wordParts = parseExampleWordsString(trimmed.replace(/^"/, '').replace(/"$/, ''));
      currentWords.push(...wordParts);
    }
  }
  
  // Save last entry
  if (currentKanji) {
    wordsMap.set(currentKanji, currentWords);
  }
  
  console.log(`  Loaded example words for ${wordsMap.size} kanji`);
  return wordsMap;
}

function parseExampleWordsString(str) {
  const words = [];
  const lines = str.split('\n');
  for (const line of lines) {
    const trimmed = line.trim().replace(/^"/, '').replace(/"$/, '');
    if (!trimmed) continue;
    
    // Format: "word - reading - meaning"
    const parts = trimmed.split(' - ');
    if (parts.length >= 3) {
      words.push({
        word: parts[0].trim(),
        reading: parts[1].trim(),
        meaning: parts.slice(2).join(' - ').trim()
      });
    } else if (parts.length === 2) {
      words.push({
        word: parts[0].trim(),
        reading: parts[1].trim(),
        meaning: ''
      });
    }
  }
  return words;
}

// ─── Load compact learning data (better format) ──────────────
function loadCompactLearning() {
  console.log('  Loading jouyou-kanji-learning-compact.csv...');
  const lines = fs.readFileSync(path.join(NIHONGO_MASTER, 'jouyou-kanji-learning-compact.csv'), 'utf-8').split('\n');
  const data = new Map();
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Format: kanji meaning readings example_words_separated_by_/
    // Ex: 亜 sub- a 亜鉛/東亜/亜熱帯
    // Ex: 挨 "push open" ai 挨拶
    let match;
    if (trimmed.includes('"')) {
      match = trimmed.match(/^(\S+)\s+"([^"]+)"\s+(\S+)\s*(.*)$/);
    } else {
      match = trimmed.match(/^(\S+)\s+(\S+)\s+(\S+)\s*(.*)$/);
    }
    
    if (match) {
      const kanji = match[1];
      const meaning = match[2];
      const readings = match[3];
      const exampleWordsStr = match[4] || '';
      const examples = exampleWordsStr.split('/').filter(Boolean).map(w => ({ word: w.trim() }));
      
      data.set(kanji, {
        meaning,
        readings: readings.split('/').filter(Boolean),
        exampleWords: examples,
      });
    }
  }
  
  console.log(`  Loaded compact data for ${data.size} kanji`);
  return data;
}

// ─── Load components (kanji→components) ──────────────────────
function loadComponents() {
  console.log('  Loading components-kc.csv...');
  const lines = fs.readFileSync(path.join(NIHONGO_MASTER, 'components-kc.csv'), 'utf-8').split('\n');
  const compMap = new Map();
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    // Format: kanji,component1component2...
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) continue;
    
    const kanji = trimmed.substring(0, commaIdx);
    const components = [...trimmed.substring(commaIdx + 1)].filter(c => c.trim());
    
    if (kanji && components.length > 0) {
      compMap.set(kanji, components);
    }
  }
  
  console.log(`  Loaded components for ${compMap.size} kanji`);
  return compMap;
}

// ─── Copy KanjiVG SVGs for new kanji ─────────────────────────
function copyKanjiVGForNewKanji(kanjiChars) {
  console.log('  Copying KanjiVG SVGs for new kanji...');
  let copied = 0, alreadyExists = 0, notFound = 0;
  
  if (!fs.existsSync(KANJIVG_PUBLIC)) {
    fs.mkdirSync(KANJIVG_PUBLIC, { recursive: true });
  }
  
  const svgPaths = new Map();
  
  for (const ch of kanjiChars) {
    const hex = ch.charCodeAt(0).toString(16).padStart(5, '0');
    const filename = `${hex}.svg`;
    const destPath = path.join(KANJIVG_PUBLIC, filename);
    const srcPath = path.join(KANJIVG_SOURCE, filename);
    
    if (fs.existsSync(destPath)) {
      svgPaths.set(ch, `/kanjivg/${filename}`);
      alreadyExists++;
      continue;
    }
    
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      svgPaths.set(ch, `/kanjivg/${filename}`);
      copied++;
    } else {
      notFound++;
    }
  }
  
  console.log(`  SVGs: ${copied} copied, ${alreadyExists} already existed, ${notFound} not found`);
  return svgPaths;
}

// ─── MAIN ────────────────────────────────────────────────────
async function main() {
  console.log('============================================');
  console.log('  MEGA KANJI IMPORT - Merging All Sources');
  console.log('============================================\n');
  
  // Step 1: Load all data sources
  console.log('--- Step 1: Loading all data sources ---');
  const jouyouKanji = loadJouyouKanji();
  const strokeCounts = loadStrokeCounts();
  const compactData = loadCompactLearning();
  const components = loadComponents();
  const vocabJLPTMap = buildKanjiJLPTMap(JLPT_VOCAB);
  
  // Step 2: Get existing kanji from DB (Irodori data)
  console.log('\n--- Step 2: Loading existing DB kanji ---');
  const existingKanji = await prisma.kanji.findMany();
  const existingChars = new Set(existingKanji.map(k => k.character));
  console.log(`  Existing kanji in DB: ${existingKanji.length}`);
  
  // Step 3: Enrich existing kanji (add stroke counts, components, etc.)
  console.log('\n--- Step 3: Enriching existing kanji ---');
  let enriched = 0;
  for (const existing of existingKanji) {
    const updates = {};
    let needsUpdate = false;
    
    // Add stroke count if missing
    if (!existing.strokeCount && strokeCounts.has(existing.character)) {
      updates.strokeCount = strokeCounts.get(existing.character);
      needsUpdate = true;
    }
    
    // Add components if missing
    if ((!existing.components || existing.components.length === 0) && components.has(existing.character)) {
      updates.components = components.get(existing.character);
      needsUpdate = true;
    }
    
    // Enrich example words if compact data has more
    if (compactData.has(existing.character)) {
      const compact = compactData.get(existing.character);
      const existingWords = existing.exampleWords || [];
      if (Array.isArray(existingWords) && compact.exampleWords.length > existingWords.length) {
        // Merge: keep existing, add new compact words
        const existingWordTexts = new Set(existingWords.map(w => w.word));
        const newWords = [...existingWords];
        for (const w of compact.exampleWords) {
          if (!existingWordTexts.has(w.word)) {
            newWords.push(w);
          }
        }
        if (newWords.length > existingWords.length) {
          updates.exampleWords = newWords;
          needsUpdate = true;
        }
      }
    }
    
    // Mark source
    if (!existing.source) {
      updates.source = 'irodori';
      needsUpdate = true;
    }
    
    if (needsUpdate) {
      await prisma.kanji.update({
        where: { id: existing.id },
        data: updates,
      });
      enriched++;
    }
  }
  console.log(`  Enriched ${enriched} existing kanji with additional data`);
  
  // Step 4: Prepare new kanji from jouyou set
  console.log('\n--- Step 4: Preparing new jouyou kanji ---');
  const newKanjiChars = [];
  for (const [char] of jouyouKanji) {
    if (!existingChars.has(char)) {
      newKanjiChars.push(char);
    }
  }
  console.log(`  New kanji to add: ${newKanjiChars.length}`);
  
  // Step 5: Copy SVGs for new kanji
  console.log('\n--- Step 5: Copying SVGs ---');
  const svgPaths = copyKanjiVGForNewKanji(newKanjiChars);
  
  // Also build SVG paths for existing kanji (in case they need updating)
  for (const existing of existingKanji) {
    const hex = existing.character.charCodeAt(0).toString(16).padStart(5, '0');
    svgPaths.set(existing.character, `/kanjivg/${hex}.svg`);
  }
  
  // Step 6: Insert new kanji
  console.log('\n--- Step 6: Inserting new kanji ---');
  let inserted = 0, errors = 0;
  
  for (const char of newKanjiChars) {
    const jouyou = jouyouKanji.get(char);
    const compact = compactData.get(char);
    const stroke = strokeCounts.get(char);
    const comps = components.get(char) || [];
    const svgPath = svgPaths.get(char);
    
    // Determine JLPT level from vocab data or default to N1
    let jlptLevel = getBestJLPTLevel(char, vocabJLPTMap) || 'N1';
    
    // Build readings
    let onyomi = jouyou ? [...jouyou.onyomi] : [];
    let kunyomi = jouyou ? [...jouyou.kunyomi] : [];
    
    // Build meanings
    let meanings = jouyou ? [...jouyou.meanings] : [];
    if (compact && compact.meaning && !meanings.includes(compact.meaning)) {
      meanings = [compact.meaning, ...meanings];
    }
    
    // Build example words from compact data
    let exampleWords = [];
    if (compact && compact.exampleWords) {
      exampleWords = compact.exampleWords;
    }
    
    try {
      await prisma.kanji.create({
        data: {
          character: char,
          onyomi,
          kunyomi,
          meanings,
          jlptLevel,
          strokeCount: stroke || null,
          components: comps,
          radicals: [],
          exampleWords: exampleWords.length > 0 ? exampleWords : undefined,
          svgPath: svgPath || null,
          source: 'jouyou',
        },
      });
      inserted++;
    } catch (e) {
      if (!e.message.includes('Unique constraint')) {
        console.error(`  Error inserting ${char}: ${e.message}`);
      }
      errors++;
    }
  }
  
  console.log(`  Inserted: ${inserted}, Errors: ${errors}`);
  
  // Step 7: Final stats
  console.log('\n--- Step 7: Final Statistics ---');
  const totalKanji = await prisma.kanji.count();
  
  const byLevel = {};
  for (const level of ['N5', 'N4', 'N3', 'N2', 'N1']) {
    byLevel[level] = await prisma.kanji.count({ where: { jlptLevel: level } });
  }
  
  const withSvg = await prisma.kanji.count({ where: { svgPath: { not: null } } });
  const withStroke = await prisma.kanji.count({ where: { strokeCount: { not: null } } });
  const withComponents = await prisma.kanji.count({ where: { components: { isEmpty: false } } });
  
  const bySource = {};
  const sources = await prisma.$queryRaw`SELECT source, COUNT(*)::int as count FROM "Kanji" GROUP BY source`;
  for (const s of sources) {
    bySource[s.source || 'unknown'] = s.count;
  }
  
  console.log(`\n  TOTAL KANJI: ${totalKanji}`);
  console.log(`  By JLPT level: ${JSON.stringify(byLevel)}`);
  console.log(`  With SVG diagrams: ${withSvg}`);
  console.log(`  With stroke counts: ${withStroke}`);
  console.log(`  With components: ${withComponents}`);
  console.log(`  By source: ${JSON.stringify(bySource)}`);
  
  console.log('\n============================================');
  console.log('  MEGA KANJI IMPORT COMPLETE!');
  console.log('============================================');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
