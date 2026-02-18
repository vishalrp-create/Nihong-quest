import { NextRequest, NextResponse } from "next/server";
import {
  analyzeTextDifficulty,
  suggestStudyPath,
} from "@/lib/jlpt-classifier";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { success: false, error: "Missing 'text' field (string)" },
        { status: 400 }
      );
    }

    const analysis = await analyzeTextDifficulty(text);
    const studyPath = suggestStudyPath(analysis.overallLevel);

    return NextResponse.json({
      success: true,
      data: {
        ...analysis,
        studyPath,
      },
    });
  } catch (error) {
    console.error("Classification error:", error);
    return NextResponse.json(
      { success: false, error: "Classification failed" },
      { status: 500 }
    );
  }
}
