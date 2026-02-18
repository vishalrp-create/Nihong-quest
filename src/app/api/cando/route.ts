// API endpoint for Can-Do competency statements
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const level = searchParams.get('level'); // JLPT level
    const cefrLevel = searchParams.get('cefr'); // CEFR level (A1, A2, etc.)
    const skillType = searchParams.get('skill'); // SPEAKING, LISTENING, etc.
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const lessonBook = searchParams.get('book'); // Filter by irodori book
    const topic = searchParams.get('topic'); // Filter by topic

    // Build filter
    const where: any = {};
    
    if (level) {
      where.jlptLevel = level;
    }

    if (cefrLevel) {
      where.cefrLevel = cefrLevel;
    }
    
    if (skillType) {
      where.skillType = skillType;
    }
    
    if (lessonBook) {
      where.lessonBook = lessonBook;
    }

    if (topic) {
      where.topicName = { contains: topic };
    }

    // Get paginated results
    const [statements, totalCount] = await Promise.all([
      prisma.canDoStatement.findMany({
        where,
        skip: offset,
        take: Math.min(limit, 1000),
        orderBy: [
          { lessonBook: 'asc' },
          { activityNumber: 'asc' }
        ]
      }),
      prisma.canDoStatement.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: statements,
      count: statements.length,
      totalCount,
      offset,
      limit
    });
  } catch (error: any) {
    console.error('Error fetching Can-Do statements:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
