/**
 * SM-2 Spaced Repetition Algorithm
 * Based on the SuperMemo SM-2 algorithm by Piotr Wozniak
 * 
 * Quality ratings:
 *   0 - Complete blackout, no recall
 *   1 - Incorrect, but upon seeing the answer, remembered
 *   2 - Incorrect, but the answer seemed easy to recall
 *   3 - Correct, but with serious difficulty
 *   4 - Correct, with some hesitation
 *   5 - Perfect response, instant recall
 */

export interface SRSCard {
  easeFactor: number;   // E-Factor (minimum 1.3)
  interval: number;     // Days until next review
  repetitions: number;  // Consecutive correct answers
}

export interface SRSResult extends SRSCard {
  nextReviewDate: Date;
}

/**
 * Calculate the next review parameters using SM-2
 */
export function calculateSRS(card: SRSCard, quality: number): SRSResult {
  // Clamp quality between 0-5
  quality = Math.max(0, Math.min(5, quality));

  let { easeFactor, interval, repetitions } = card;

  if (quality >= 3) {
    // Correct response
    switch (repetitions) {
      case 0:
        interval = 1;
        break;
      case 1:
        interval = 6;
        break;
      default:
        interval = Math.round(interval * easeFactor);
        break;
    }
    repetitions += 1;
  } else {
    // Incorrect response — reset
    repetitions = 0;
    interval = 1;
  }

  // Update ease factor
  easeFactor =
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

  // Minimum ease factor is 1.3
  if (easeFactor < 1.3) {
    easeFactor = 1.3;
  }

  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    easeFactor: Math.round(easeFactor * 100) / 100,
    interval,
    repetitions,
    nextReviewDate,
  };
}

/**
 * Convert a 1-4 button press (Again, Hard, Good, Easy) to SM-2 quality
 */
export function buttonToQuality(button: "again" | "hard" | "good" | "easy"): number {
  const mapping: Record<string, number> = {
    again: 1,
    hard: 3,
    good: 4,
    easy: 5,
  };
  return mapping[button] ?? 3;
}

/**
 * Get human-readable interval string
 */
export function formatInterval(days: number): string {
  if (days === 0) return "Now";
  if (days === 1) return "1 day";
  if (days < 7) return `${days} days`;
  if (days < 30) return `${Math.round(days / 7)} weeks`;
  if (days < 365) return `${Math.round(days / 30)} months`;
  return `${Math.round(days / 365)} years`;
}

/**
 * Estimate next intervals for preview on buttons
 */
export function previewIntervals(card: SRSCard): Record<string, string> {
  return {
    again: formatInterval(calculateSRS(card, 1).interval),
    hard: formatInterval(calculateSRS(card, 3).interval),
    good: formatInterval(calculateSRS(card, 4).interval),
    easy: formatInterval(calculateSRS(card, 5).interval),
  };
}
