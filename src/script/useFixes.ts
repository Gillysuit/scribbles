import { useRef, useState, type KeyboardEvent } from "react";
import {
  fixAt,
  newFix,
  rangeToHighlight,
  restoreFixes,
  shiftFixes,
  tidyFixes,
  type Fix,
  type RemovedFix,
} from "./fixes";
import type { Section } from "./scriptModel";
import type { SectionPatch } from "./sectionEdits";

/** Shared by all sections, so a sentence cut from one keeps its highlight when pasted in another. */
let recentlyRemoved: RemovedFix[] = [];
const REMEMBERED = 50;

/** A section's highlights: adding, opening, stepping through and removing them. */
export function useFixes(section: Section, onChange: (patch: SectionPatch) => void) {
  const { text, fixes } = section;
  const textarea = useRef<HTMLTextAreaElement>(null);
  const lastOpened = useRef<string | null>(null);
  const [open, setOpen] = useState<{ id: string; focus: boolean } | null>(null);

  function show(fix: Fix, focus: boolean) {
    lastOpened.current = fix.id;
    setOpen({ id: fix.id, focus });
  }

  /** Changes the text and moves the highlights with it. */
  function changeText(next: string, box: HTMLTextAreaElement) {
    const change = { before: text, after: next, cursor: box.selectionEnd };
    const shifted = shiftFixes(fixes, change);
    const restored = restoreFixes(shifted.fixes, recentlyRemoved, change);
    recentlyRemoved = [...shifted.removed, ...restored.removed].slice(0, REMEMBERED);
    setOpen(null);
    onChange({ text: next, fixes: restored.fixes });
  }

  /** Highlights the selection, or the sentence at the cursor, and opens its comment. */
  function highlight() {
    if (textarea.current === null) return;
    const { selectionStart, selectionEnd } = textarea.current;
    const existing = selectionStart === selectionEnd ? fixAt(fixes, selectionStart) : undefined;
    if (existing !== undefined) return show(existing, true);
    const range = rangeToHighlight(text, selectionStart, selectionEnd);
    if (range === null) return;
    const next = tidyFixes([...fixes, newFix(range.start, range.end)]);
    onChange({ fixes: next });
    const added = fixAt(next, range.start);
    if (added !== undefined) show(added, true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") setOpen(null);
    if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      highlight();
    }
  }

  /** Clicking a highlight shows its comment, and leaves the cursor in the text. */
  function handleClick() {
    const box = textarea.current;
    if (box === null || box.selectionStart !== box.selectionEnd) return;
    const fix = fixAt(fixes, box.selectionStart);
    if (fix !== undefined) show(fix, false);
  }

  function openNext() {
    const last = fixes.findIndex((fix) => fix.id === lastOpened.current);
    show(fixes[(last + 1) % fixes.length], true);
  }

  function setComment(id: string, comment: string) {
    onChange({ fixes: fixes.map((fix) => (fix.id === id ? { ...fix, comment } : fix)) });
  }

  /** Closes the comment and puts the cursor back in the text, after the highlight. */
  function close(fix: Fix) {
    setOpen(null);
    textarea.current?.focus({ preventScroll: true });
    textarea.current?.setSelectionRange(fix.end, fix.end);
  }

  function remove(fix: Fix) {
    onChange({ fixes: fixes.filter((other) => other.id !== fix.id) });
    close(fix);
  }

  const openFix = fixes.find((fix) => fix.id === open?.id);
  return {
    textarea,
    openFix,
    focusComment: open?.focus ?? false,
    changeText,
    highlight,
    openNext,
    setComment,
    close,
    remove,
    dismiss: () => setOpen(null),
    handleKeyDown,
    handleClick,
  };
}
