import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { JLPTLevel, CardCategory } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const level = searchParams.get("level") as JLPTLevel | null;
    const category = searchParams.get("category") as CardCategory | null;
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 1000);
    const offset = parseInt(searchParams.get("offset") || "0");

    // Build the query filter
    const where: { level?: JLPTLevel; category?: CardCategory } = {};
    if (level) where.level = level;
    if (category) where.category = category;

    // Get total count
    const totalCount = await prisma.studyCard.count({ where });

    // Fetch cards from database
    const cards = await prisma.studyCard.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        front: true,
        back: true,
        kanji: true,
        hiragana: true,
        romaji: true,
        meaning: true,
        exampleSentence: true,
        exampleTranslation: true,
        audioUrl: true,
        level: true,
        category: true,
        tags: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: cards,
      count: cards.length,
      totalCount: totalCount,
      offset: offset,
      limit: limit,
    });
  } catch (error) {
    console.error("Error fetching cards:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch cards" },
      { status: 500 }
    );
  }
}
