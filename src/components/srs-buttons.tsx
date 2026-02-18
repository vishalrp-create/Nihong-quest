"use client";

import { buttonToQuality, previewIntervals, type SRSCard } from "@/lib/srs";

interface SRSButtonsProps {
  card: SRSCard;
  onRate: (quality: "again" | "hard" | "good" | "easy") => void;
}

export function SRSButtons({ card, onRate }: SRSButtonsProps) {
  const intervals = previewIntervals(card);

  const buttons = [
    { key: "again" as const, label: "Again", color: "bg-red-500/20 text-red-400 hover:bg-red-500/30 border-red-500/30" },
    { key: "hard" as const, label: "Hard", color: "bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 border-orange-500/30" },
    { key: "good" as const, label: "Good", color: "bg-green-500/20 text-green-400 hover:bg-green-500/30 border-green-500/30" },
    { key: "easy" as const, label: "Easy", color: "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 border-blue-500/30" },
  ];

  return (
    <div className="flex gap-3 justify-center">
      {buttons.map((btn) => (
        <button
          key={btn.key}
          onClick={() => onRate(btn.key)}
          className={`flex flex-col items-center px-6 py-3 rounded-xl border ${btn.color} transition-colors min-w-[80px]`}
        >
          <span className="font-bold text-sm">{btn.label}</span>
          <span className="text-xs opacity-70 mt-1">{intervals[btn.key]}</span>
        </button>
      ))}
    </div>
  );
}
