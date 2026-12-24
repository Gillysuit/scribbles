import { newFix, tidyFixes } from "./fixes";
import { sectionName, type Section } from "./scriptModel";

/**
 * Highlights sit in the last block of the script file, so the essay above has no
 * markup in it. Each one quotes its text, with the comment (if any) underneath:
 *
 *   ---
 *
 *   # Fixes
 *
 *   ## Do fewer things
 *
 *   > In my Cargo cult video, I summarized this
 *
 *   fix transition here
 */
export type SavedFix = {
  /** The section's name. */
  name: string;
  quote: string;
  /** Which match of the quote it is, counting from 1, when the section repeats it. */
  match: number;
  comment: string;
};

const DIVIDER = /(?:^|\n)---[ \t\r]*\n\s*# Fixes[ \t\r]*\n\s*(?=## )/;
const HEADING = /^## +(.*)$/;
const QUOTE = /^> ?(.*)$/;
const MATCH = /^<!-- match (\d+) -->$/;
/** Comment lines that would read as part of the format get a backslash in front. */
const NEEDS_ESCAPE = /^(?=\\*(?:>|## |# Fixes|<!-- match ))/gm;
const ESCAPED = /^\\(?=\\*(?:>|## |# Fixes|<!-- match ))/;

/** Splits the highlights off the end of a file's text. */
export function splitFixes(text: string): { text: string; fixes: SavedFix[] } {
  const divider = DIVIDER.exec(text);
  if (divider === null) return { text, fixes: [] };

  const fixes: SavedFix[] = [];
  let name = "";
  let current: SavedFix | null = null;
  let inQuote = false;
  for (const line of text.slice(divider.index + divider[0].length).split("\n")) {
    const heading = HEADING.exec(line.trimEnd());
    const quote = QUOTE.exec(line);
    const match = MATCH.exec(line.trim());
    if (heading !== null) {
      name = heading[1].trim();
      current = null;
    } else if (quote !== null && inQuote && current !== null) {
      current.quote += `\n${quote[1]}`;
    } else if (quote !== null) {
      current = { name, quote: quote[1], match: 1, comment: "" };
      fixes.push(current);
    } else if (match !== null && current !== null) {
      current.match = Number(match[1]);
    } else if (current !== null) {
      current.comment += `${line.replace(ESCAPED, "")}\n`;
    } else if (line.trim() !== "") {
      current = { name, quote: "", match: 1, comment: `${line}\n` };
      fixes.push(current);
    }
    inQuote = quote !== null;
  }

  const rest = text.slice(0, divider.index).trimEnd();
  return {
    text: rest === "" ? "" : `${rest}\n`,
    fixes: fixes.map((fix) => ({ ...fix, comment: fix.comment.trim() })),
  };
}

/** Puts the highlights at the end of the file. Adds nothing when there are none. */
export function joinFixes(text: string, fixes: SavedFix[]): string {
  if (fixes.length === 0) return text;
  const blocks = fixes.flatMap(({ name, quote, match, comment }, index) => [
    name === fixes[index - 1]?.name ? "" : `## ${name}`,
    quote.split("\n").map((line) => (line === "" ? ">" : `> ${line}`)).join("\n"),
    match > 1 ? `<!-- match ${match} -->` : "",
    comment.trim().replace(NEEDS_ESCAPE, "\\"),
  ]);
  return `${text.trimEnd()}\n\n---\n\n# Fixes\n\n${blocks.filter((block) => block !== "").join("\n\n")}\n`;
}

/** Where the nth match of a quote starts, or -1. */
function findMatch(text: string, quote: string, match: number): number {
  let start = quote === "" ? -1 : text.indexOf(quote);
  for (let n = 1; n < match && start !== -1; n += 1) start = text.indexOf(quote, start + 1);
  return start;
}

export function fixesFromSections(sections: Section[]): SavedFix[] {
  return sections.flatMap((section, index) =>
    section.fixes.map((fix) => {
      const raw = section.text.slice(fix.start, fix.end);
      const quote = raw.trim();
      const start = fix.start + raw.length - raw.trimStart().length;
      let match = 1;
      while (quote !== "" && findMatch(section.text, quote, match) < start) match += 1;
      return { name: sectionName(section.title.trim(), index), quote, match, comment: fix.comment.trim() };
    }),
  );
}

/**
 * Finds each highlight's text again: in its own section first, then in any other.
 * When the text was rewritten outside the sections view, the highlight becomes a
 * scratchpad line, so its comment is not lost.
 */
export function attachFixes(sections: Section[], saved: SavedFix[]): Section[] {
  const attached = sections.map((section) => ({ ...section }));
  for (const { name, quote, match, comment } of saved) {
    const own = attached.filter((section, index) => sectionName(section.title, index) === name);
    const target = [...own, ...attached].find((section) => findMatch(section.text, quote, 1) !== -1);
    if (target === undefined) {
      const home = own[0] ?? attached[0];
      const line = [quote === "" ? "" : `"${quote.replace(/\s+/g, " ")}"`, comment].filter((part) => part !== "");
      home.notes = [home.notes, `- Fix: ${line.join(" ")}`].filter((part) => part !== "").join("\n");
      continue;
    }
    const exact = findMatch(target.text, quote, match);
    const start = exact === -1 ? findMatch(target.text, quote, 1) : exact;
    target.fixes = tidyFixes([...target.fixes, newFix(start, start + quote.length, comment)]);
  }
  return attached;
}
