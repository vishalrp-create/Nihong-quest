const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const JISHO_API_BASE = 'https://jisho.org/api/v1/search/words';
const REQUEST_DELAY_MS = 1000; // 1 second between requests (safer, avoids rate limiting)
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000; // 2 seconds between retries

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchMeaningFromJisho(word, retryCount = 0) {
  try {
    const response = await fetch(`${JISHO_API_BASE}?keyword=${encodeURIComponent(word)}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      if (response.status === 429 && retryCount < MAX_RETRIES) {
        // Rate limited, retry with exponential backoff
        console.log(`  ⏳ Rate limited on ${word}, retrying in ${RETRY_DELAY_MS}ms...`);
        await sleep(RETRY_DELAY_MS);
        return fetchMeaningFromJisho(word, retryCount + 1);
      }
      return null;
    }
    
    const data = await response.json();
    
    if (data.data && data.data[0]) {
      const result = data.data[0];
      const senses = result.senses || [];
      
      if (senses[0] && senses[0].english_definitions) {
        return senses[0].english_definitions[0];
      }
    }
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      console.log(`  ⚠️  Error fetching ${word}, retrying... (${retryCount + 1}/${MAX_RETRIES})`);
      await sleep(RETRY_DELAY_MS);
      return fetchMeaningFromJisho(word, retryCount + 1);
    }
    console.error(`  ❌ Failed to fetch ${word}: ${error.message}`);
  }
  return null;
}

async function enrichExampleWords() {
  try {
    const BATCH_SIZE = 5; // Smaller batches to reduce memory and API pressure
    const total = await prisma.kanji.count({
      where: { exampleWords: { not: null } }
    });
    
    console.log(`🚀 Enriching ${total} kanji with example words...`);
    console.log(`⏱️  Request delay: ${REQUEST_DELAY_MS}ms between requests`);
    console.log(`📦 Batch size: ${BATCH_SIZE} kanji per batch\n`);
    
    let processed = 0;
    let updated = 0;
    
    // Process in batches
    for (let i = 0; i < total; i += BATCH_SIZE) {
      const kanji = await prisma.kanji.findMany({
        where: { exampleWords: { not: null } },
        select: { id: true, character: true, exampleWords: true },
        skip: i,
        take: BATCH_SIZE
      });
      
      for (const k of kanji) {
        if (!Array.isArray(k.exampleWords)) continue;
        
        let modified = false;
        const enrichedWords = [];
        
        for (const word of k.exampleWords) {
          const enriched = { ...word };
          
          // Add meaning if missing
          if (!enriched.meaning) {
            const meaning = await fetchMeaningFromJisho(word.word);
            if (meaning) {
              enriched.meaning = meaning;
              modified = true;
              console.log(`  ✓ ${word.word} → ${meaning}`);
            } else {
              console.log(`  ○ ${word.word} (no meaning found)`);
            }
            
            // Add delay to avoid rate limiting
            await sleep(REQUEST_DELAY_MS);
          }
          
          enrichedWords.push(enriched);
        }
        
        if (modified) {
          await prisma.kanji.update({
            where: { id: k.id },
            data: { exampleWords: enrichedWords }
          });
          updated++;
        }
        
        processed++;
        if (processed % 3 === 0 || processed === total) {
          const percent = Math.round((processed / total) * 100);
          console.log(`📊 Progress: ${processed}/${total} (${percent}%) | Updated: ${updated}\n`);
        }
      }
    }
    
    console.log(`\n${'='.repeat(50)}`);
    console.log(`✅ Enrichment Complete!`);
    console.log(`✅ Total Updated: ${updated}/${total} kanji`);
    console.log(`${'='.repeat(50)}\n`);
  } finally {
    await prisma.$disconnect();
  }
}

enrichExampleWords();
