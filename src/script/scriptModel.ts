import type { Fix } from "./fixes";

export type Section = {
  id: string;
  /** Empty for text that comes before the first heading. */
  title: string;
  text: string;
  /** The scratchpad beside the section. Saved under the script, never timed. */
  notes: string;
  /** Highlighted stretches of the text to come back to, in order. */
  fixes: Fix[];
  /** A heads-up length for the section, not a limit. */
  targetMinutes: number;
  /** Ticked off as finished. Saved in the file. */
  done: boolean;
  /** Folded down to its header. Not saved: a section starts folded when it is done. */
  collapsed: boolean;
};

export type Script = {
  sections: Section[];
  /** Title options for the video, the primary one first. */
  titles: string[];
  /** Thumbnail image paths inside the scripts folder, the primary one first. */
  thumbnails: string[];
  /** Frontmatter lines this app does not own. They are written back unchanged. */
  extraFrontmatter: string[];
};

export const INTRO_TARGET_MINUTES = 1;
export const SECTION_TARGET_MINUTES = 3;

/** The target a section gets until you change it: 1 minute for the first, 3 for the rest. */
export function defaultTargetMinutes(index: number): number {
  return index === 0 ? INTRO_TARGET_MINUTES : SECTION_TARGET_MINUTES;
}

export function newSection(title: string, targetMinutes: number): Section {
  return { id: crypto.randomUUID(), title, text: "", notes: "", fixes: [], targetMinutes, done: false, collapsed: false };
}

export function defaultScript(): Script {
  return {
    sections: [
      newSection("Intro", INTRO_TARGET_MINUTES),
      newSection("Section 2", SECTION_TARGET_MINUTES),
    ],
    titles: [],
    thumbnails: [],
    extraFrontmatter: [],
  };
}

/** What to call a section on screen when it has no title. */
export function sectionName(title: string, index: number): string {
  if (title !== "") return title;
  return index === 0 ? "Intro" : "Untitled section";
}
