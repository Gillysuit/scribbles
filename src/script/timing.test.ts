import { describe, expect, it } from "vitest";
import {
  countWords,
  formatTime,
  offsetAfterWords,
  openingMarks,
  openingRanges,
  partStats,
  secondsForWords,
} from "./timing";

describe("countWords", () => {
  it("counts words split by any whitespace", () => {
    expect(countWords("One two\nthree\t four")).toBe(4);
  });

  it("returns 0 for empty or blank text", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("  \n ")).toBe(0);
  });

  it("skips tokens that are only punctuation", () => {
    expect(countWords("A wasted week -- okay month.")).toBe(5);
  });

  it("counts contractions, hyphenated words and numbers as one word each", () => {
    expect(countWords("I wasn't lightning-in-a-bottle 80/20")).toBe(4);
  });
});

describe("secondsForWords", () => {
  it("turns words into seconds at the given pace", () => {
    expect(secondsForWords(160, 160)).toBe(60);
    expect(secondsForWords(80, 160)).toBe(30);
  });

  it("returns 0 when the pace is 0", () => {
    expect(secondsForWords(100, 0)).toBe(0);
  });
});

describe("formatTime", () => {
  it("formats minutes and padded seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(59.4)).toBe("0:59");
    expect(formatTime(59.6)).toBe("1:00");
    expect(formatTime(185)).toBe("3:05");
  });
});

describe("offsetAfterWords", () => {
  it("returns the offset just after the nth word", () => {
    expect(offsetAfterWords("one two three", 2)).toBe(7);
  });

  it("returns 0 when n is 0 or less", () => {
    expect(offsetAfterWords("one two", 0)).toBe(0);
    expect(offsetAfterWords("one two", -5)).toBe(0);
  });

  it("returns the text length when the text is shorter than n words", () => {
    expect(offsetAfterWords("one two", 9)).toBe(7);
  });

  it("does not count punctuation-only tokens", () => {
    expect(offsetAfterWords("one -- two three", 2)).toBe(10);
  });
});

describe("openingMarks", () => {
  const tenWords = "a b c d e f g h i j";

  it("places both marks inside the first section", () => {
    expect(openingMarks(tenWords, 0, 8)).toEqual({ first30End: 7, first60End: 15 });
  });

  it("carries the marks into a later section", () => {
    expect(openingMarks(tenWords, 6, 8)).toEqual({ first30End: 0, first60End: 3 });
  });

  it("puts no marks in a section that starts after the first minute", () => {
    expect(openingMarks(tenWords, 20, 8)).toEqual({ first30End: 0, first60End: 0 });
  });
});

describe("partStats", () => {
  it("counts each part and the words before it", () => {
    expect(partStats(["a b", "", "c d e"])).toEqual([
      { words: 2, wordsBefore: 0 },
      { words: 0, wordsBefore: 2 },
      { words: 3, wordsBefore: 2 },
    ]);
  });
});

describe("openingRanges", () => {
  it("returns both tints, shifted by the offset", () => {
    expect(openingRanges("a b c d e f g h i j", 0, 8, 100)).toEqual([
      { start: 100, end: 107, tier: "first30" },
      { start: 107, end: 115, tier: "first60" },
    ]);
  });

  it("returns nothing for a section after the first minute", () => {
    expect(openingRanges("a b c", 50, 8)).toEqual([]);
  });
});
