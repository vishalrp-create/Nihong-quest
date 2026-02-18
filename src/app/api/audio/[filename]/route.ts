import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = params.filename;
    
    // Base path to your audio files
    const audioBasePath = "a:\\Target nihongo\\JLPT\\日本語そうまとめN5　Book andaudio";
    const filePath = join(audioBasePath, filename);

    // Read the file
    const fileBuffer = await readFile(filePath);
    
    // Determine content type
    const contentType = filename.endsWith(".mp3") 
      ? "audio/mpeg" 
      : filename.endsWith(".mp4") || filename.endsWith(".m4a")
      ? "audio/mp4"
      : "audio/mpeg";

    // Return the audio file
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000",
      },
    });
  } catch (error) {
    console.error("Error serving audio file:", error);
    return NextResponse.json(
      { error: "Audio file not found" },
      { status: 404 }
    );
  }
}
