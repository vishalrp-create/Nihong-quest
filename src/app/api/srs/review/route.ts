import { NextRequest, NextResponse } from "next/server";
import { calculateSRS, buttonToQuality, type SRSCard } from "@/lib/srs";

/**
 * POST /api/srs/review
 * Calculate next review parameters after user rates a card
 * Body: {
 *   easeFactor: number,
 *   interval: number,
 *   repetitions: number,
 *   rating: "again" | "hard" | "good" | "easy"
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { easeFactor, interval, repetitions, rating } = body;

    if (!rating || easeFactor === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: easeFactor, interval, repetitions, rating" },
        { status: 400 }
      );
    }

    const card: SRSCard = {
      easeFactor: easeFactor ?? 2.5,
      interval: interval ?? 0,
      repetitions: repetitions ?? 0,
    };

    const quality = buttonToQuality(rating);
    const result = calculateSRS(card, quality);

    return NextResponse.json({
      ...result,
      nextReviewDate: result.nextReviewDate.toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to calculate SRS" }, { status: 500 });
  }
}
