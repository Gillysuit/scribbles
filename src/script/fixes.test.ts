import { describe, expect, it } from "vitest";
import { newFix, rangeToHighlight, restoreFixes, shiftFixes, tidyFixes } from "./fixes";
import { layerMarks } from "./marks";

const text = "One here. Two here. Three.";
const two = () => newFix(10, 19, "why");
const quoted = (value: string, fixes: { start: number; end: number }[]) =>
  fixes.map((fix) => value.slice(fix.start, fix.end));

describe("shiftFixes", () => {
  const after = (next: string, cursor = next.length) =>
    quoted(next, shiftFixes([two()], { before: text, after: next, cursor }).fixes);

  it("follows edits before, inside and after the highlight", () => {
    expect(after("Zero. " + text, 6)).toEqual(["Two here."]);
    expect(after("One here. Two right here. Three.", 20)).toEqual(["Two right here."]);
    expect(after(text + " Four.")).toEqual(["Two here."]);
  });

  it("does not grow when typing at either edge", () => {
    expect(after("One here. xTwo here. Three.", 11)).toEqual(["Two here."]);
    expect(after("One here. Two here.x Three.", 20)).toEqual(["Two here."]);
  });

  it("shrinks when part of it is deleted", () => {
    expect(after("One here. Two")).toEqual(["Two"]);
    expect(after("One here. Three.", 10)).toEqual([]);
  });

  it("comes back when its text is pasted elsewhere", () => {
    const cut = "One here. Three.";
    const { fixes, removed } = shiftFixes([two()], { before: text, after: cut, cursor: 10 });
    const pasted = "Two here. One here. Three.";
    const restored = restoreFixes(fixes, removed, { before: cut, after: pasted, cursor: 10 });
    expect(quoted(pasted, restored.fixes)).toEqual(["Two here."]);
    expect(restored.fixes[0].comment).toBe("why");
    expect(restored.removed).toEqual([]);
  });

  it("does not come back while typing something else", () => {
    const removed = [{ quote: "here", comment: "" }];
    expect(restoreFixes([], removed, { before: "One here", after: "One here.", cursor: 9 }).fixes).toEqual([]);
  });
});

describe("rangeToHighlight", () => {
  const pick = (start: number, end: number) => {
    const range = rangeToHighlight(text, start, end);
    return range === null ? null : text.slice(range.start, range.end);
  };

  it("trims the spaces around a selection", () => {
    expect(pick(9, 20)).toBe("Two here.");
    expect(pick(9, 10)).toBeNull();
  });

  it("takes the sentence at the cursor when nothing is selected", () => {
    expect(pick(2, 2)).toBe("One here.");
    expect(pick(13, 13)).toBe("Two here.");
    expect(pick(text.length, text.length)).toBe("Three.");
    expect(rangeToHighlight("a\n\nb", 2, 2)).toBeNull();
  });
});

describe("layerMarks", () => {
  it("lays highlights over the opening tint and alternates their colors", () => {
    const marks = layerMarks([{ start: 0, end: 15, tier: "first30" }], [newFix(4, 6), newFix(6, 8), newFix(14, 20)]);
    expect(marks.map(({ start, end, className }) => [start, end, className])).toEqual([
      [0, 4, "mark-first30"],
      [4, 6, "mark-fix fix-color-0"],
      [6, 8, "mark-fix fix-color-1"],
      [8, 14, "mark-first30"],
      [14, 20, "mark-fix fix-color-2"],
    ]);
  });

  it("joins highlights that overlap", () => {
    const joined = tidyFixes([newFix(5, 9, "b"), newFix(0, 6, "a")]);
    expect(joined).toMatchObject([{ start: 0, end: 9, comment: "a\nb" }]);
  });
});
