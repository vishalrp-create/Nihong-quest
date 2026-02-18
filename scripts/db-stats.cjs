const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

(async () => {
  const cards = await p.studyCard.count();
  const kanji = await p.kanji.count();
  const grammar = await p.grammarPattern.count();
  const cando = await p.canDoStatement.count();
  const resources = await p.learningResource.count();

  console.log('');
  console.log('============================================');
  console.log('  NIHONGO QUEST — PLATFORM DATA SUMMARY');
  console.log('============================================');
  console.log('');
  console.log('--- DATABASE TOTALS ---');
  console.log('  StudyCards (flashcards):', cards);
  console.log('  Kanji entries:', kanji);
  console.log('  Grammar patterns:', grammar);
  console.log('  Can-Do statements:', cando);
  console.log('  Learning resources:', resources);
  console.log('  GRAND TOTAL:', cards + kanji + grammar + cando + resources);
  console.log('');

  // Flashcards by JLPT level
  const byLevel = await p.studyCard.groupBy({ by: ['level'], _count: true, orderBy: { level: 'asc' } });
  console.log('--- FLASHCARDS BY JLPT LEVEL ---');
  byLevel.forEach(l => console.log('  ' + l.level + ': ' + l._count));
  console.log('');

  // Flashcards by category
  const byCat = await p.studyCard.groupBy({ by: ['category'], _count: true });
  byCat.sort((a, b) => b._count - a._count);
  console.log('--- FLASHCARDS BY CATEGORY ---');
  byCat.forEach(c => console.log('  ' + c.category + ': ' + c._count));
  console.log('');

  // Kanji by JLPT level
  const kanjiByLevel = await p.kanji.groupBy({ by: ['jlptLevel'], _count: true, orderBy: { jlptLevel: 'asc' } });
  console.log('--- KANJI BY JLPT LEVEL ---');
  kanjiByLevel.forEach(k => console.log('  ' + k.jlptLevel + ': ' + k._count));
  const kanjiWithSvg = await p.kanji.count({ where: { svgPath: { not: null } } });
  console.log('  With SVG stroke diagrams: ' + kanjiWithSvg + '/' + kanji);
  console.log('');

  // Kanji by Irodori book
  const kanjiByBook = await p.kanji.groupBy({ by: ['lessonBook'], _count: true, orderBy: { lessonBook: 'asc' } });
  console.log('--- KANJI BY IRODORI BOOK ---');
  kanjiByBook.forEach(k => console.log('  ' + k.lessonBook + ': ' + k._count));
  console.log('');

  // Grammar by book
  const gramByBook = await p.grammarPattern.groupBy({ by: ['lessonBook'], _count: true, orderBy: { lessonBook: 'asc' } });
  console.log('--- GRAMMAR PATTERNS BY IRODORI BOOK ---');
  gramByBook.forEach(g => console.log('  ' + g.lessonBook + ': ' + g._count));
  console.log('');

  // Can-Do by skill
  const candoBySkill = await p.canDoStatement.groupBy({ by: ['skillType'], _count: true });
  candoBySkill.sort((a, b) => b._count - a._count);
  console.log('--- CAN-DO STATEMENTS BY SKILL TYPE ---');
  candoBySkill.forEach(c => console.log('  ' + c.skillType + ': ' + c._count));
  console.log('');

  // Can-Do by CEFR
  const candoByCefr = await p.canDoStatement.groupBy({ by: ['cefrLevel'], _count: true, orderBy: { cefrLevel: 'asc' } });
  console.log('--- CAN-DO STATEMENTS BY CEFR LEVEL ---');
  candoByCefr.forEach(c => console.log('  ' + c.cefrLevel + ': ' + c._count));
  console.log('');

  // Can-Do by JLPT
  const candoByJlpt = await p.canDoStatement.groupBy({ by: ['jlptLevel'], _count: true, orderBy: { jlptLevel: 'asc' } });
  console.log('--- CAN-DO STATEMENTS BY JLPT LEVEL ---');
  candoByJlpt.forEach(c => console.log('  ' + c.jlptLevel + ': ' + c._count));
  console.log('');

  // Flashcards with audio
  const withAudio = await p.studyCard.count({ where: { audioUrl: { not: null } } });
  console.log('--- MEDIA ---');
  console.log('  Flashcards with audio: ' + withAudio);
  console.log('  KanjiVG SVG files: ' + kanjiWithSvg);
  console.log('');

  await p.$disconnect();
})();
