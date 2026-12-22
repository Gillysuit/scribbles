import type { ScriptDoc, ViewMode } from "./useScriptFile";

/** The id of the plain view's textarea. */
export const PLAIN_TEXT_ID = "plain-text";

/** The id of a section's page in sections view. */
export function sectionElementId(sectionId: string): string {
  return `section-${sectionId}`;
}

/**
 * Brings a section into view and puts the cursor in it. In plain view that is
 * the place in the page where the section's text starts.
 */
export function focusSection(doc: ScriptDoc, mode: ViewMode, plainStart: number, index: number): void {
  if (mode === "plain") {
    const textarea = document.getElementById(PLAIN_TEXT_ID);
    if (!(textarea instanceof HTMLTextAreaElement)) return;
    textarea.focus();
    textarea.setSelectionRange(plainStart, plainStart);
    return;
  }
  const card = document.getElementById(sectionElementId(doc.sections[index].id));
  card?.scrollIntoView({ block: "start", behavior: "smooth" });
  card?.querySelector("textarea")?.focus({ preventScroll: true });
}
