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

export type OpeningMarks = {
  /** Where the first 30 seconds of the video end inside this text. */
  first30End: number;
  /** Where the first minute of the video ends inside this text. */
  first60End: number;
};

/**
 * Finds where the video's first 30 seconds and first minute end inside one section,
 * given how many words come before that section.
 */
export function openingMarks(text: string, wordsBefore: number, wpm: number): OpeningMarks {
  const wordsIn30 = Math.round(wpm / 2);
  const wordsIn60 = Math.round(wpm);
  return {
    first30End: offsetAfterWords(text, wordsIn30 - wordsBefore),
    first60End: offsetAfterWords(text, wordsIn60 - wordsBefore),
  };
}

export type MarkRange = {
  start: number;
  end: number;
  tier: "first30" | "first60";
};

/**
 * The stretches of one section's text to tint: the video's first 30 seconds, then
 * the rest of its first minute. `offset` is where the section's text starts when
 * it is part of a longer text.
 */
export function openingRanges(
  text: string,
  wordsBefore: number,
  wpm: number,
  offset = 0,
): MarkRange[] {
  const { first30End, first60End } = openingMarks(text, wordsBefore, wpm);
  const ranges: MarkRange[] = [];
  if (first30End > 0) {
    ranges.push({ start: offset, end: offset + first30End, tier: "first30" });
  }
  if (first60End > first30End) {
    ranges.push({ start: offset + first30End, end: offset + first60End, tier: "first60" });
  }
  return ranges;
}
