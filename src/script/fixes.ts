/** A stretch of a section's text highlighted to come back to, with an optional comment. */
export type Fix = {
  id: string;
  start: number;
  end: number;
  comment: string;
};

/** A highlight whose text was deleted, kept so undo or a paste can bring it back. */
export type RemovedFix = { quote: string; comment: string };

export function newFix(start: number, end: number, comment = ""): Fix {
  return { id: crypto.randomUUID(), start, end, comment };
}

/** Sorts highlights and joins any that overlap. */
export function tidyFixes(fixes: Fix[]): Fix[] {
  const tidy: Fix[] = [];
  for (const fix of [...fixes].sort((a, b) => a.start - b.start)) {
    const last = tidy.at(-1);
    if (last === undefined || fix.start >= last.end) {
      tidy.push(fix);
      continue;
    }
    const comment = [last.comment, fix.comment].filter((part) => part !== "").join("\n");
    tidy[tidy.length - 1] = { ...last, end: Math.max(last.end, fix.end), comment };
  }
  return tidy;
}

/** The highlight at a cursor position, if any. */
export function fixAt(fixes: Fix[], position: number): Fix | undefined {
  return fixes.find((fix) => position >= fix.start && position < fix.end);
}

/** The selection without the spaces around it or, with nothing selected, the sentence at the cursor. */
export function rangeToHighlight(text: string, start: number, end: number): { start: number; end: number } | null {
  let from = start;
  let to = end;
  if (start === end) {
    const lineStart = text.lastIndexOf("\n", start - 1) + 1;
    const line = text.slice(lineStart).split("\n", 1)[0];
    for (const match of line.matchAll(/.+?(?:[.!?…]+["”'’)]*(?=\s|$)|$)/g)) {
      from = lineStart + match.index;
      to = from + match[0].length;
      if (start <= to) break;
    }
  }
  while (from < to && /\s/.test(text[from])) from += 1;
  while (to > from && /\s/.test(text[to - 1])) to -= 1;
  return from < to ? { start: from, end: to } : null;
}

/** An edit to a section's text. The cursor sits right after what was typed, pasted or deleted. */
export type TextChange = { before: string; after: string; cursor: number };

/**
 * Where two versions of a text differ: old [from, oldEnd) became new [from, newEnd).
 * The cursor settles cases the text cannot, such as cutting "Two. " from "Two. Three."
 */
function changedRange({ before, after, cursor }: TextChange) {
  const shorter = Math.min(before.length, after.length);
  let tail = after.length - cursor;
  if (tail > shorter || !before.endsWith(after.slice(cursor))) {
    tail = 0;
    while (tail < shorter && before.at(-1 - tail) === after.at(-1 - tail)) tail += 1;
  }
  let from = 0;
  while (from < shorter - tail && before[from] === after[from]) from += 1;
  return { from, oldEnd: before.length - tail, newEnd: after.length - tail };
}

/** Moves highlights along with an edit. One whose text is all gone is handed back as removed. */
export function shiftFixes(fixes: Fix[], change: TextChange): { fixes: Fix[]; removed: RemovedFix[] } {
  const { from, oldEnd, newEnd } = changedRange(change);
  const kept: Fix[] = [];
  const removed: RemovedFix[] = [];
  for (const fix of fixes) {
    let { start, end } = fix;
    if (start >= oldEnd) start += newEnd - oldEnd;
    else if (start >= from) start = newEnd;
    if (end >= oldEnd && end > from) end += newEnd - oldEnd;
    else if (end > from) end = from;
    if (start < end) kept.push({ ...fix, start, end });
    else removed.push({ quote: change.before.slice(fix.start, fix.end), comment: fix.comment });
  }
  return { fixes: kept, removed };
}

/** Brings back removed highlights whose text an edit has just put in. */
export function restoreFixes(fixes: Fix[], removed: RemovedFix[], change: TextChange) {
  const { after } = change;
  const { from, newEnd } = changedRange(change);
  const restored = [...fixes];
  const stillRemoved = removed.filter(({ quote, comment }) => {
    if (newEnd - from < quote.length) return true;
    const start = after.indexOf(quote, Math.max(0, from - quote.length));
    const end = start + quote.length;
    const isNew = start !== -1 && start <= newEnd && end >= from;
    if (!isNew || restored.some((fix) => fix.start < end && start < fix.end)) return true;
    restored.push(newFix(start, end, comment));
    return false;
  });
  return { fixes: tidyFixes(restored), removed: stillRemoved };
}
