import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format seconds into MM:SS or HH:MM:SS
 */
export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Get color for JLPT level badges
 */
export function getLevelColor(level: string): string {
  const colors: Record<string, string> = {
    N5: "bg-green-500",
    N4: "bg-blue-500",
    N3: "bg-yellow-500",
    N2: "bg-orange-500",
    N1: "bg-red-500",
  };
  return colors[level] || "bg-gray-500";
}

/**
 * Get category icon name (lucide)
 */
export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    KANJI: "type",
    VOCABULARY: "book-open",
    GRAMMAR: "file-text",
    READING: "eye",
    LISTENING: "headphones",
  };
  return icons[category] || "circle";
}
