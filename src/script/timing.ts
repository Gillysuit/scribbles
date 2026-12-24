/** Gil's measured pace, script words to finished radio cut. */
export const DEFAULT_WPM = 160;

const TOKEN = /\S+/g;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** Counts spoken words. A token with no letter or digit, such as "--", is not a word. */
export function countWords(text: string): number {
  let count = 0;
  for (const match of text.matchAll(TOKEN)) {
    if (HAS_LETTER_OR_DIGIT.test(match[0])) count += 1;
  }
  return count;
}

export function secondsForWords(words: number, wpm: number): number {
  return wpm > 0 ? (words / wpm) * 60 : 0;
}

/** Formats seconds as m:ss, rounded to the nearest second. */
export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

/**
 * The character offset just after the nth word of the text.
 * Returns 0 when n is 0 or less, and the text length when the text has fewer than n words.
 */
export function offsetAfterWords(text: string, n: number): number {
  if (n <= 0) return 0;
  let count = 0;
  for (const match of text.matchAll(TOKEN)) {
    if (!HAS_LETTER_OR_DIGIT.test(match[0])) continue;
    count += 1;
    if (count === n) return match.index + match[0].length;
  }
  return text.length;
}

/** How many words each part has, and how many come before it in the script. */
export function partStats(texts: string[]): { words: number; wordsBefore: number }[] {
  let wordsBefore = 0;
  return texts.map((text) => {
    const words = countWords(text);
    const stats = { words, wordsBefore };
    wordsBefore += words;
    return stats;
  });
}

/**
 * Where the two opening colors end, in seconds from the start of the video.
 * The code calls them first30 and first60 after their defaults.
 */
export type OpeningSeconds = { first: number; second: number };

export const DEFAULT_OPENING: OpeningSeconds = { first: 30, second: 60 };

/** The furthest an opening color can reach, in seconds. */
export const LONGEST_OPENING = 180;

/** Moves one mark. The first pushes the second along ahead of it; the second stops at the first. */
export function moveOpening(opening: OpeningSeconds, key: keyof OpeningSeconds, seconds: number): OpeningSeconds {
  return key === "first"
    ? { first: seconds, second: Math.max(seconds, opening.second) }
    : { ...opening, second: Math.max(seconds, opening.first) };
}

export function isOpeningSeconds(value: unknown): value is OpeningSeconds {
  if (typeof value !== "object" || value === null || !("first" in value) || !("second" in value)) return false;
  return [value.first, value.second].every((seconds) => typeof seconds === "number" && seconds >= 0);
}

export type OpeningMarks = {
  /** Where the first color ends inside this text. */
  first30End: number;
  /** Where the second color ends inside this text. */
  first60End: number;
};

/**
 * Finds where the opening colors end inside one section,
 * given how many words come before that section.
 */
export function openingMarks(
  text: string,
  wordsBefore: number,
  wpm: number,
  opening: OpeningSeconds,
): OpeningMarks {
  const wordsBy = (seconds: number) => Math.round((wpm * seconds) / 60);
  return {
    first30End: offsetAfterWords(text, wordsBy(opening.first) - wordsBefore),
    first60End: offsetAfterWords(text, wordsBy(opening.second) - wordsBefore),
  };
}

export type MarkRange = {
  start: number;
  end: number;
  tier: "first30" | "first60";
};

/**
 * The stretches of one section's text to tint, one color and then the other.
 * A color set to end at 0, or before the other one does, is left out. `offset` is where the section's text starts when
 * it is part of a longer text.
 */
export function openingRanges(
  text: string,
  wordsBefore: number,
  wpm: number,
  opening: OpeningSeconds,
  offset = 0,
): MarkRange[] {
  const { first30End, first60End } = openingMarks(text, wordsBefore, wpm, opening);
  const ranges: MarkRange[] = [];
  if (first30End > 0) {
    ranges.push({ start: offset, end: offset + first30End, tier: "first30" });
  }
  if (first60End > first30End) {
    ranges.push({ start: offset + first30End, end: offset + first60End, tier: "first60" });
  }
  return ranges;
}
