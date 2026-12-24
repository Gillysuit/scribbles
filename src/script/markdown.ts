import { attachFixes, fixesFromSections, joinFixes, splitFixes } from "./fixesFormat";
import { joinFrontmatter, splitFrontmatter } from "./frontmatter";
import {
  defaultTargetMinutes,
  newSection,
  sectionName,
  type Script,
  type Section,
} from "./scriptModel";
import {
  attachNotes,
  joinScratchpad,
  notesFromSections,
  splitScratchpad,
  type SectionNotes,
} from "./scratchpad";

/**
 * A script file is plain markdown. Each "## " line starts a section, and text
 * before the first one is the intro. See frontmatter.ts for the lines on top
 * and scratchpad.ts and fixesFormat.ts for the notes and highlights at the bottom.
 */

const HEADING = /^## +(.*)$/;

export type BodyRegion = {
  title: string;
  /** Where the section's text starts in the body, just after its heading line. */
  start: number;
  /** Where the section's text ends: the next heading line, or the end of the body. */
  end: number;
};

/** Finds each section's text inside a markdown body. */
export function bodyRegions(body: string): BodyRegion[] {
  const regions: BodyRegion[] = [{ title: "", start: 0, end: body.length }];
  let offset = 0;
  for (const line of body.split("\n")) {
    const heading = HEADING.exec(line.trimEnd());
    if (heading !== null) {
      regions[regions.length - 1].end = offset;
      const start = Math.min(offset + line.length + 1, body.length);
      regions.push({ title: heading[1].trim(), start, end: body.length });
    }
    offset += line.length + 1;
  }
  const first = regions[0];
  const hasLeadingText = body.slice(first.start, first.end).trim() !== "";
  return hasLeadingText || regions.length === 1 ? regions : regions.slice(1);
}

/** The names of the sections that are ticked off as done, as the file records them. */
export function doneSectionNames(sections: Section[]): string[] {
  return sections.flatMap((section, index) =>
    section.done ? [sectionName(section.title.trim(), index)] : [],
  );
}

export function sectionsFromBody(
  body: string,
  targets: number[],
  doneNames: string[] = [],
  scratchpad: SectionNotes[] = [],
): Section[] {
  const sections = bodyRegions(body).map((region, index) => {
    const done = doneNames.includes(sectionName(region.title, index));
    return {
      ...newSection(region.title, targets[index] ?? defaultTargetMinutes(index)),
      text: body.slice(region.start, region.end).trim(),
      done,
      collapsed: done,
    };
  });
  return attachNotes(sections, scratchpad);
}

/** A first section with no title, text or notes leaves nothing in the file, so it is not written. */
function writtenSections(sections: Section[]): Section[] {
  const [first, ...rest] = sections;
  const firstIsBlank =
    first !== undefined && [first.title, first.text, first.notes].every((part) => part.trim() === "");
  return firstIsBlank ? rest : sections;
}

export function bodyFromSections(sections: Section[]): string {
  const blocks = writtenSections(sections).map((section, index) => {
    // An untitled intro needs no heading, unless it has only notes: then the heading keeps its place.
    const untitled = index === 0 && section.text.trim() !== "" ? "" : sectionName("", index);
    const title = section.title.trim() || untitled;
    const heading = title === "" ? "" : `## ${title}`;
    return [heading, section.text.trim()].filter((part) => part !== "").join("\n\n");
  });
  return blocks.length === 0 ? "" : `${blocks.join("\n\n")}\n`;
}

/** The essay alone: the file without its frontmatter, notes or highlights. */
export function essayFromMarkdown(markdown: string): string {
  return splitScratchpad(splitFixes(splitFrontmatter(markdown).body).text).body;
}

export function parseScript(markdown: string): Script {
  const { body: content, frontmatter } = splitFrontmatter(markdown);
  const { text, fixes } = splitFixes(content);
  const { body, scratchpad } = splitScratchpad(text);
  const sections = sectionsFromBody(body, frontmatter.targets, frontmatter.doneSections, scratchpad);
  return {
    sections: attachFixes(sections, fixes),
    titles: frontmatter.titles,
    thumbnails: frontmatter.thumbnails,
    extraFrontmatter: frontmatter.extra,
  };
}

/**
 * Writes the script as a file. In plain view the body is the text as typed;
 * otherwise it is built from the sections.
 */
export function serializeScript(script: Script, plainBody?: string): string {
  const written = plainBody === undefined ? writtenSections(script.sections) : script.sections;
  const frontmatter = {
    targets: written.map((section) => section.targetMinutes),
    titles: script.titles,
    thumbnails: script.thumbnails,
    doneSections: doneSectionNames(written),
    extra: script.extraFrontmatter,
  };
  const body = plainBody ?? bodyFromSections(script.sections);
  const withNotes = joinScratchpad(body, notesFromSections(written));
  return joinFrontmatter(frontmatter, joinFixes(withNotes, fixesFromSections(written)));
}
