"use client";

import { useState, useCallback, useEffect } from "react";
import { Flashcard } from "@/components/flashcard";
import { SRSButtons } from "@/components/srs-buttons";
import { type SRSCard } from "@/lib/srs";
import { ArrowLeft, ArrowRight, Shuffle, RotateCcw, Filter, ChevronLeft, ChevronRight } from "lucide-react";

interface Card {
  id: string;
  front: string;
  back: string;
  kanji?: string | null;
  hiragana?: string | null;
  romaji?: string | null;
  meaning?: string | null;
  exampleSentence?: string | null;
  exampleTranslation?: string | null;
  audioUrl?: string | null;
  level: string;
  category: string;
}

const BATCH_SIZE = 50;

export default function FlashcardsPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [studiedCount, setStudiedCount] = useState(0);
  const [level, setLevel] = useState<string>("N5");
  const [category, setCategory] = useState<string>("VOCABULARY");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [batch, setBatch] = useState(0);

  const totalBatches = Math.ceil(totalCount / BATCH_SIZE);

  // Fetch cards from API when filters or batch change
  useEffect(() => {
    const fetchCards = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (level) params.append("level", level);
        if (category) params.append("category", category);
        params.append("limit", String(BATCH_SIZE));
        params.append("offset", String(batch * BATCH_SIZE));

        const url = `/api/cards?${params.toString()}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.success && data.data && data.data.length > 0) {
          setCards(data.data);
          setTotalCount(data.totalCount || data.data.length);
          setCurrentIndex(0);
        } else {
          setError(`No cards found for ${level} ${category}`);
          setCards([]);
          setTotalCount(0);
        }
      } catch (err) {
        console.error("Error fetching cards:", err);
        setError("Failed to load cards. Please try again.");
        setCards([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, [level, category, batch]);

  // Reset batch when filters change
  useEffect(() => {
    setBatch(0);
    setStudiedCount(0);
  }, [level, category]);

  const currentCard = cards[currentIndex];

  const goNext = useCallback(() => {
    if (cards.length > 0) {
      if (currentIndex === cards.length - 1 && batch < totalBatches - 1) {
        setBatch((b) => b + 1);
      } else {
        setCurrentIndex((prev) => (prev + 1) % cards.length);
      }
    }
  }, [cards.length, currentIndex, batch, totalBatches]);

  const goPrev = useCallback(() => {
    if (cards.length > 0) {
      if (currentIndex === 0 && batch > 0) {
        setBatch((b) => b - 1);
      } else {
        setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
      }
    }
  }, [cards.length, currentIndex, batch]);

  const shuffleCards = useCallback(() => {
    if (cards.length > 0) {
      const shuffled = [...cards].sort(() => Math.random() - 0.5);
      setCards(shuffled);
      setCurrentIndex(0);
    }
  }, [cards]);

  const handleRate = useCallback(() => {
    setStudiedCount((prev) => prev + 1);
    goNext();
  }, [goNext]);

  const srsCard: SRSCard = {
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
  };

  const globalIndex = batch * BATCH_SIZE + currentIndex + 1;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Flashcards</h1>
          <p className="text-gray-400 text-sm">
            {cards.length > 0
              ? `Card ${globalIndex} of ${totalCount} · ${studiedCount} studied this session`
              : "Select filters to load cards"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={shuffleCards}
            disabled={cards.length === 0}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Shuffle batch"
          >
            <Shuffle size={18} />
          </button>
          <button
            onClick={() => {
              setBatch(0);
              setCurrentIndex(0);
              setStudiedCount(0);
            }}
            disabled={cards.length === 0}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Reset"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
        <div className="flex items-center gap-2 flex-1">
          <Filter size={16} className="text-gray-400" />
          <label className="text-sm text-gray-400">Level:</label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
            aria-label="Select JLPT Level"
          >
            <option value="N5">N5 (Beginner)</option>
            <option value="N4">N4 (Elementary)</option>
            <option value="N3">N3 (Intermediate)</option>
            <option value="N2">N2 (Upper-Intermediate)</option>
            <option value="N1">N1 (Advanced)</option>
          </select>
        </div>
        <div className="flex items-center gap-2 flex-1">
          <label className="text-sm text-gray-400">Category:</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
            aria-label="Select Study Category"
          >
            <option value="VOCABULARY">Vocabulary</option>
            <option value="KANJI">Kanji</option>
            <option value="GRAMMAR">Grammar</option>
            <option value="READING">Reading</option>
            <option value="LISTENING">Listening</option>
          </select>
        </div>
      </div>

      {/* Batch Navigation */}
      {totalBatches > 1 && !loading && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setBatch((b) => Math.max(0, b - 1))}
            disabled={batch === 0}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex gap-1.5">
            {Array.from({ length: totalBatches }, (_, i) => (
              <button
                key={i}
                onClick={() => setBatch(i)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${
                  i === batch
                    ? "bg-pink-500 text-white"
                    : "bg-gray-800 text-gray-500 hover:bg-gray-700"
                }`}
              >
                {i + 1}
              </button>
            )).slice(Math.max(0, batch - 3), Math.min(totalBatches, batch + 4))}
          </div>
          <button
            onClick={() => setBatch((b) => Math.min(totalBatches - 1, b + 1))}
            disabled={batch >= totalBatches - 1}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
          <span className="text-xs text-gray-500 ml-2">
            {BATCH_SIZE} cards/batch · {totalCount} total
          </span>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12 text-gray-400">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          Loading cards...
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-12">
          <p className="text-red-400 mb-4">{error}</p>
          <p className="text-sm text-gray-500">Try selecting a different level or category</p>
        </div>
      )}

      {/* Progress bar */}
      {cards.length > 0 && !loading && (
        <div className="w-full bg-gray-800 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-pink-500 to-red-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          />
        </div>
      )}

      {/* Card */}
      {currentCard && !loading && !error && (
        <Flashcard
          front={currentCard.front}
          back={currentCard.back}
          kanji={currentCard.kanji || undefined}
          hiragana={currentCard.hiragana || undefined}
          romaji={currentCard.romaji || undefined}
          meaning={currentCard.meaning || undefined}
          exampleSentence={currentCard.exampleSentence || undefined}
          exampleTranslation={currentCard.exampleTranslation || undefined}
          audioUrl={currentCard.audioUrl || undefined}
          category={currentCard.category}
        />
      )}

      {/* SRS Rating Buttons */}
      {cards.length > 0 && !loading && !error && (
        <SRSButtons card={srsCard} onRate={handleRate} />
      )}

      {/* Navigation */}
      {cards.length > 0 && !loading && !error && (
        <div className="flex justify-between">
          <button
            onClick={goPrev}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft size={16} /> Previous
          </button>
          <span className="text-sm text-gray-500 self-center">
            {currentIndex + 1} / {cards.length} in batch
          </span>
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            Next <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Keyboard hints */}
      {cards.length > 0 && !loading && !error && (
        <div className="text-center text-xs text-gray-600">
          Click card to flip · Use buttons to rate your recall · 50 cards per batch
        </div>
      )}
    </div>
  );
}
