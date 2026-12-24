import { bodyRegions } from "./markdown";
import type { ScriptDoc, ViewMode } from "./useScriptFile";

/** One section of the script as the current view sees it. */
export type ScriptPart = {
  title: string;
  text: string;
  /** Where the text starts inside the plain view's body. Always 0 in sections view. */
  start: number;
  /** Ticked off as done. Only known in sections view. */
  done: boolean;
  /** How many highlights are left to fix. Only known in sections view. */
  fixCount: number;
};

/** The script's sections, read from whichever representation the current view edits. */
export function scriptParts(doc: ScriptDoc, mode: ViewMode): ScriptPart[] {
  if (mode === "sections") {
    return doc.sections.map((section) => ({
      title: section.title,
      text: section.text,
      start: 0,
      done: section.done,
      fixCount: section.fixes.length,
    }));
  }
  return bodyRegions(doc.plainBody).map((region) => ({
    title: region.title,
    text: doc.plainBody.slice(region.start, region.end),
    start: region.start,
    done: false,
    fixCount: 0,
  }));
}

/** The file name without its folder or ".md". */
export function nameFromPath(path: string): string {
  const fileName = path.split(/[/\\]/).pop() ?? path;
  return fileName.replace(/\.md$/, "");
}
