"use client";

import { useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";

interface FlashcardProps {
  front: string;
  back: string;
  kanji?: string;
  hiragana?: string;
  romaji?: string;
  meaning?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  audioUrl?: string;
  category?: string;
}

export function Flashcard({
  front,
  back,
  kanji,
  hiragana,
  romaji,
  meaning,
  exampleSentence,
  exampleTranslation,
  audioUrl,
  category,
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const playAudio = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  return (
    <div
      className="perspective cursor-pointer select-none"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className={`card-flip relative w-full min-h-[320px] ${
          isFlipped ? "flipped" : ""
        }`}
      >
        {/* Front */}
        <div className="card-front absolute inset-0 bg-gray-900 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
          {category && (
            <span className="absolute top-4 left-4 text-xs bg-gray-800 px-2 py-1 rounded text-gray-400">
              {category}
            </span>
          )}
          {audioUrl && (
            <button
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                playAudio();
              }}
            >
              <Volume2 size={18} />
            </button>
          )}

          {kanji && (
            <div className="text-6xl md:text-8xl font-bold mb-4">{kanji}</div>
          )}
          <div className="text-2xl md:text-3xl font-semibold">{front}</div>

          <p className="text-sm text-gray-500 mt-6">Tap to reveal answer</p>
        </div>

        {/* Back */}
        <div className="card-back absolute inset-0 bg-gray-800 border border-pink-500/30 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
          <div className="space-y-4 w-full">
            {hiragana && (
              <div className="text-3xl text-pink-400">{hiragana}</div>
            )}
            {romaji && (
              <div className="text-lg text-gray-400 italic">{romaji}</div>
            )}
            <div className="text-2xl font-bold">{back}</div>
            {meaning && meaning !== back && (
              <div className="text-lg text-gray-300">{meaning}</div>
            )}
            {exampleSentence && (
              <div className="mt-4 p-4 bg-gray-900/50 rounded-xl text-left">
                <p className="text-base">{exampleSentence}</p>
                {exampleTranslation && (
                  <p className="text-sm text-gray-400 mt-1">
                    {exampleTranslation}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500 mt-6">
            <RotateCcw size={14} />
            Tap to flip back
          </div>
        </div>
      </div>
    </div>
  );
}
