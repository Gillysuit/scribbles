import { sectionName, type Section } from "./scriptModel";

/**
 * Each section's scratchpad sits at the bottom of the script file, under a
 * rule and a "# Scratchpad" heading, with one "## " heading per section:
 *
 *   ---
 *
 *   # Scratchpad
 *
 *   ## Do fewer things
 *
 *   1. Managing several worktrees at once
 */

/** One section's notes, under the name the file records for that section. */
export type SectionNotes = { name: string; notes: string };

const DIVIDER = /(?:^|\n)---[ \t\r]*\n\s*# Scratchpad[ \t\r]*(?:\n|$)/;
const HEADING = /^## +(.*)$/;

/** Splits the script's own text from the notes under it. */
export function splitScratchpad(text: string): { body: string; scratchpad: SectionNotes[] } {
  const divider = DIVIDER.exec(text);
  if (divider === null) return { body: text, scratchpad: [] };

  const entries: { name: string; lines: string[] }[] = [];
  for (const line of text.slice(divider.index + divider[0].length).split("\n")) {
    const heading = HEADING.exec(line.trimEnd());
    if (heading !== null) {
      entries.push({ name: heading[1].trim(), lines: [] });
      continue;
    }
    // Notes typed above the first heading belong to the intro.
    if (entries.length === 0 && line.trim() !== "") entries.push({ name: "Intro", lines: [] });
    // A note line that looks like a heading is saved with a backslash in front.
    entries.at(-1)?.lines.push(line.replace(/^\\(?=\\*(?:## |# Fixes))/, ""));
  }

  const script = text.slice(0, divider.index).trimEnd();
  return {
    body: script === "" ? "" : `${script}\n`,
    scratchpad: entries.map(({ name, lines }) => ({ name, notes: lines.join("\n").trim() })),
  };
}

/** Puts the notes back under the script. Adds nothing when every scratchpad is empty. */
export function joinScratchpad(body: string, scratchpad: SectionNotes[]): string {
  if (scratchpad.length === 0) return body;
  const blocks = scratchpad.map(({ name, notes }) =>
    [`## ${name}`, notes.trim().replace(/^(?=\\*(?:## |# Fixes))/gm, "\\")].filter((part) => part !== "").join("\n\n"),
  );
  return `${body.trimEnd()}\n\n---\n\n# Scratchpad\n\n${blocks.join("\n\n")}\n`;
}

/** The notes to write, by section name. */
export function notesFromSections(sections: Section[]): SectionNotes[] {
  const named = sections.map((section, index) => ({
    name: sectionName(section.title.trim(), index),
    notes: section.notes.trim(),
  }));
  // When two sections share a name, an empty first one is kept so the second keeps its own notes.
  return named.filter(({ name, notes }, index) =>
    notes !== "" || named.slice(index + 1).some((later) => later.name === name && later.notes !== ""),
  );
}

/**
 * Hands each section its notes by name. If a heading was renamed outside the
 * sections view, its notes go to the first section, labeled, so none are lost.
 */
export function attachNotes(sections: Section[], scratchpad: SectionNotes[]): Section[] {
  const unclaimed = [...scratchpad];
  const attached = sections.map((section, index) => {
    const name = sectionName(section.title, index);
    const match = unclaimed.findIndex((entry) => entry.name === name);
    return match === -1 ? section : { ...section, notes: unclaimed.splice(match, 1)[0].notes };
  });
  const strays = unclaimed.filter(({ notes }) => notes !== "");
  if (strays.length === 0) return attached;
  const labeled = strays.map(({ name, notes }) => `From "${name}":\n${notes}`);
  const [first, ...rest] = attached;
  return [{ ...first, notes: [first.notes, ...labeled].filter((part) => part !== "").join("\n\n") }, ...rest];
}
