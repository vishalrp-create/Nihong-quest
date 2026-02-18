// API endpoint for Kanji with stroke diagrams and progression
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const level = searchParams.get('level');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search'); // Search by character or meaning
    const lessonBook = searchParams.get('book'); // Filter by irodori book

    // Build filter
    const where: any = {};
    
    if (level) {
      where.jlptLevel = level;
    }
    
    if (lessonBook) {
      where.lessonBook = lessonBook;
    }

    if (search) {
      where.OR = [
        { character: { contains: search } },
        { meanings: { has: search } }
      ];
    }

    // Get paginated results
    const [kanji, totalCount] = await Promise.all([
      prisma.kanji.findMany({
        where,
        skip: offset,
        take: Math.min(limit, 1000),
        orderBy: [
          { irodoriNumber: 'asc' },
          { character: 'asc' }
        ]
      }),
      prisma.kanji.count({ where })
    ]);

    return NextResponse.json({
      success: true,
      data: kanji,
      count: kanji.length,
      totalCount,
      offset,
      limit
    });
  } catch (error: any) {
    console.error('Error fetching kanji:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
