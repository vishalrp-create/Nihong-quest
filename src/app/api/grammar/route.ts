// API endpoint for Grammar Patterns in pedagogical order
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const level = searchParams.get('level');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const lessonBook = searchParams.get('book'); // Filter by irodori book
    const topic = searchParams.get('topic'); // Filter by topic
    const search = searchParams.get('search'); // Search in pattern or example

    // Build filter
    const where: any = {};
    
    if (level) {
      where.jlptLevel = level;
    }
    
    if (lessonBook) {
      where.lessonBook = lessonBook;
    }

    if (topic) {
      where.topicName = { contains: topic };
    }

    if (search) {
      where.OR = [
        { pattern: { contains: search } },
        { exampleSentence: { contains: search } },
        { explanation: { contains: search } }
      ];
    }

    // Get paginated results
    const [patterns, totalCount] = await Promise.all([
      prisma.grammarPattern.findMany({
        where,
        skip: offset,
        take: Math.min(limit, 1000),
        orderBy: [
          { lessonBook: 'asc' },
          { orderInLesson: 'asc' }
        ]
      }),
      prisma.grammarPattern.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: patterns,
      count: patterns.length,
      totalCount,
      offset,
      limit
    });
  } catch (error: any) {
    console.error('Error fetching grammar patterns:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
