import { tidyFixes, type Fix } from "./fixes";
import type { MarkRange } from "./timing";

/** How many highlight colors there are. Neighbors always get different ones. */
export const FIX_COLORS = 3;

/** A stretch of text to color behind the text box. */
export type Mark = { start: number; end: number; className: string; fixId?: string };

/** The opening tint with the highlights laid over it, in order and not overlapping. */
export function layerMarks(opening: MarkRange[], fixes: Fix[] = []): Mark[] {
  const ordered = tidyFixes(fixes);
  const marks: Mark[] = ordered.map((fix, index) => ({
    start: fix.start,
    end: fix.end,
    className: `mark-fix fix-color-${index % FIX_COLORS}`,
    fixId: fix.id,
  }));
  for (const range of opening) {
    const className = `mark-${range.tier}`;
    let start = range.start;
    for (const fix of ordered) {
      if (fix.end <= start || fix.start >= range.end) continue;
      if (fix.start > start) marks.push({ start, end: fix.start, className });
      start = fix.end;
    }
    if (start < range.end) marks.push({ start, end: range.end, className });
  }
  return marks.sort((a, b) => a.start - b.start);
}
