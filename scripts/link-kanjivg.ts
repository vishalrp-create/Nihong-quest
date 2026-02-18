// Link Kanji to KanjiVG Stroke Diagrams
// Copies relevant SVG files and updates kanji records with SVG paths

import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function linkKanjiVGDiagrams() {
  console.log('🎨 Linking KanjiVG Stroke Diagrams...\n');

  const sourceDir = 'a:/Target nihongo/nihongo-master/nihongo-master/data/kanjivg';
  const targetDir = 'a:/Target nihongo/nihongo-quest/public/kanjivg';

  console.log('Source directory:', sourceDir);
  console.log('Target directory:', targetDir);
  console.log('Source exists:', fs.existsSync(sourceDir));
  console.log('\n');

  // Create target directory if it doesn't exist
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
    console.log(`✅ Created directory: ${targetDir}\n`);
  }

  // Get all kanji from database
  console.log('Fetching kanji from database...');
  const kanjiList = await prisma.kanji.findMany({
    select: { id: true, character: true }
  });

  console.log(`📚 Found ${kanjiList.length} kanji in database\n`);

  let successCount = 0;
  let notFoundCount = 0;
  let errorCount = 0;

  for (const kanji of kanjiList) {
    try {
      // Convert character to Unicode hex code
      const codePoint = kanji.character.codePointAt(0);
      if (!codePoint) continue;

      const hexCode = codePoint.toString(16).padStart(5, '0');
      const svgFileName = `${hexCode}.svg`;
      const sourcePath = path.join(sourceDir, svgFileName);
      const targetPath = path.join(targetDir, svgFileName);
      const webPath = `/kanjivg/${svgFileName}`;

      // Check if SVG exists
      if (fs.existsSync(sourcePath)) {
        // Copy SVG file to public directory
        fs.copyFileSync(sourcePath, targetPath);

        // Update kanji record with SVG path
        await prisma.kanji.update({
          where: { id: kanji.id },
          data: { svgPath: webPath }
        });

        successCount++;
        if (successCount % 50 === 0) {
          console.log(`  ✓ Linked ${successCount} kanji...`);
        }
      } else {
        notFoundCount++;
        if (notFoundCount <= 5) {
          console.log(`  ⚠ SVG not found for: ${kanji.character} (${hexCode}.svg)`);
        }
      }
    } catch (error) {
      errorCount++;
      console.error(`  ✗ Error processing ${kanji.character}:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 Linking Summary:');
  console.log('='.repeat(50));
  console.log(`✅ Successfully linked: ${successCount} kanji`);
  console.log(`⚠ SVG not found: ${notFoundCount} kanji`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log('='.repeat(50));
}

// Run the linking
linkKanjiVGDiagrams()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
