/**
 * List typing for a plain text box. The file keeps markdown ("- "), and the
 * box shows "• ". Both are the same length, so cursor positions match.
 */

/** Replace the text from `from` to `to` with `insert`, then put the cursor at `caret`. */
export type TextEdit = { from: number; to: number; insert: string; caret: number };

const LIST_LINE = /^([ \t]*)(?:[•*-]|(\d+)([.)])) (.*)$/;

export function showBullets(markdown: string): string {
  return markdown.replace(/^([ \t]*)[-*] /gm, "$1• ");
}

export function bulletsToMarkdown(shown: string): string {
  return shown.replace(/^([ \t]*)• /gm, "$1- ");
}

function lineStart(value: string, position: number): number {
  return value.lastIndexOf("\n", position - 1) + 1;
}

/** Space after a dash or star at the start of a line makes a bullet. */
export function startBullet(value: string, start: number, end: number): TextEdit | null {
  const from = lineStart(value, start);
  if (start !== end || !/^[ \t]*[-*]$/.test(value.slice(from, start))) return null;
  return { from: start - 1, to: start, insert: "• ", caret: start + 1 };
}

/** Counts the numbered lines straight after a new item up from its number. */
function renumber(following: string, indent: string, delimiter: string, last: number): string {
  const lines = following.split("\n");
  let number = last;
  for (let i = 1; i < lines.length; i += 1) {
    const item = LIST_LINE.exec(lines[i]);
    if (item === null || item[1] !== indent || item[2] === undefined || item[3] !== delimiter) break;
    number += 1;
    lines[i] = `${indent}${number}${delimiter} ${item[4]}`;
  }
  return lines.join("\n");
}

/** Enter in a list item starts the next one. Enter in an empty item ends the list. */
export function continueList(value: string, start: number, end: number): TextEdit | null {
  const from = lineStart(value, start);
  const newline = value.indexOf("\n", start);
  const lineEnd = newline === -1 ? value.length : newline;
  const item = LIST_LINE.exec(value.slice(from, lineEnd));
  if (item === null) return null;
  const [line, indent, digits, delimiter, content] = item;
  if (start < from + line.length - content.length) return null;
  if (content.trim() === "") return { from, to: Math.max(end, lineEnd), insert: "", caret: from };

  if (digits === undefined) {
    const insert = `\n${indent}• `;
    return { from: start, to: end, insert, caret: start + insert.length };
  }
  const next = Number(digits) + 1;
  const marker = `\n${indent}${next}${delimiter} `;
  const following = value.slice(end);
  const renumbered = renumber(following, indent, delimiter, next);
  const caret = start + marker.length;
  // Touch the lines below only when their numbers change.
  if (renumbered === following) return { from: start, to: end, insert: marker, caret };
  return { from: start, to: value.length, insert: marker + renumbered, caret };
}
