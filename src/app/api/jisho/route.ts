import { NextRequest, NextResponse } from "next/server";
import { searchJisho, enrichWithJisho } from "@/lib/jisho";

/**
 * GET /api/jisho?q=keyword
 * Search Jisho.org for a Japanese word
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json({ error: "Missing query parameter 'q'" }, { status: 400 });
  }

  try {
    const results = await searchJisho(query);
    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json({ error: "Failed to search Jisho" }, { status: 500 });
  }
}

/**
 * POST /api/jisho
 * Enrich a word with Jisho data
 * Body: { word: "漢字" }
 */
export async function POST(request: NextRequest) {
  try {
    const { word } = await request.json();

    if (!word) {
      return NextResponse.json({ error: "Missing 'word' in request body" }, { status: 400 });
    }

    const result = await enrichWithJisho(word);

    if (!result) {
      return NextResponse.json({ error: "Word not found" }, { status: 404 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json({ error: "Failed to enrich word" }, { status: 500 });
  }
}
