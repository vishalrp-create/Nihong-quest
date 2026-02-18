/**
 * Jisho.org API client for fetching Japanese word data
 * Uses the unofficial Jisho API for definitions, readings, and examples
 */

export interface JishoWord {
  slug: string;
  japanese: { word?: string; reading: string }[];
  senses: {
    english_definitions: string[];
    parts_of_speech: string[];
    tags: string[];
  }[];
  jlpt: string[];
  is_common: boolean;
}

export interface JishoResult {
  word: string;
  reading: string;
  meanings: string[];
  partsOfSpeech: string[];
  jlptLevel: string | null;
  isCommon: boolean;
}

const JISHO_API_BASE = "https://jisho.org/api/v1/search/words";

/**
 * Search Jisho.org for a Japanese word or phrase
 */
export async function searchJisho(keyword: string): Promise<JishoResult[]> {
  try {
    const url = `${JISHO_API_BASE}?keyword=${encodeURIComponent(keyword)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Jisho API error: ${response.status}`);
    }

    const data = await response.json();
    const results: JishoResult[] = data.data.map((item: JishoWord) => ({
      word: item.japanese[0]?.word || item.japanese[0]?.reading || "",
      reading: item.japanese[0]?.reading || "",
      meanings: item.senses[0]?.english_definitions || [],
      partsOfSpeech: item.senses[0]?.parts_of_speech || [],
      jlptLevel: item.jlpt.length > 0 ? item.jlpt[0].replace("jlpt-", "").toUpperCase() : null,
      isCommon: item.is_common || false,
    }));

    return results;
  } catch (error) {
    console.error("Jisho search failed:", error);
    return [];
  }
}

/**
 * Fetch words for a specific JLPT level from Jisho
 */
export async function fetchJLPTWords(level: string, page: number = 1): Promise<JishoResult[]> {
  const keyword = `#jlpt-${level.toLowerCase()}`;
  return searchJisho(`${keyword}&page=${page}`);
}

/**
 * Enrich a study card with data from Jisho
 */
export async function enrichWithJisho(word: string): Promise<JishoResult | null> {
  const results = await searchJisho(word);
  return results.length > 0 ? results[0] : null;
}
