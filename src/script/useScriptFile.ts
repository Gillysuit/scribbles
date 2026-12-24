import { useCallback, useEffect, useRef, useState } from "react";
import {
  bodyFromSections,
  doneSectionNames,
  essayFromMarkdown,
  parseScript,
  sectionsFromBody,
  serializeScript,
} from "./markdown";
import { attachFixes, fixesFromSections } from "./fixesFormat";
import { notesFromSections } from "./scratchpad";
import { errorMessage, scriptFiles } from "./scriptFiles";
import type { Script, Section } from "./scriptModel";
import { useStoredState } from "./useStoredState";

export type ViewMode = "sections" | "plain";
export type SaveState = "saved" | "edited" | "error";

/** The open script. Sections view edits `sections`; plain view edits `plainBody`. */
export type ScriptDoc = Script & {
  path: string;
  plainBody: string;
};

const SAVE_DELAY_MS = 500;

function isViewMode(value: unknown): value is ViewMode {
  return value === "sections" || value === "plain";
}

function docFromMarkdown(path: string, markdown: string): ScriptDoc {
  return { ...parseScript(markdown), path, plainBody: essayFromMarkdown(markdown) };
}

function markdownFromDoc(doc: ScriptDoc, mode: ViewMode): string {
  return serializeScript(doc, mode === "plain" ? doc.plainBody : undefined);
}

/** Loads one script file, keeps it in state, and saves edits back shortly after each one. */
export function useScriptFile(path: string | null) {
  const [doc, setDoc] = useState<ScriptDoc | null>(null);
  const [mode, setStoredMode] = useStoredState<ViewMode>(
    "video-script-editor.mode",
    "sections",
    isViewMode,
  );
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [loadError, setLoadError] = useState<string | null>(null);

  // The save timer and the window events run later, so they read the latest values from here.
  const latest = useRef({ doc, mode });
  latest.current = { doc, mode };
  const savedMarkdown = useRef("");
  const dirty = useRef(false);
  const saveTimer = useRef<number | undefined>(undefined);

  const flush = useCallback(async () => {
    window.clearTimeout(saveTimer.current);
    const current = latest.current;
    if (!dirty.current || current.doc === null) return;
    const markdown = markdownFromDoc(current.doc, current.mode);
    dirty.current = false;
    // Folding a section changes nothing in the file, so there is nothing to write.
    if (markdown === savedMarkdown.current) {
      setSaveState("saved");
      return;
    }
    try {
      await scriptFiles.write(current.doc.path, markdown);
      savedMarkdown.current = markdown;
      if (!dirty.current) setSaveState("saved");
    } catch {
      dirty.current = true;
      setSaveState("error");
    }
  }, []);

  const load = useCallback(async (target: string, isCurrent: () => boolean) => {
    try {
      const markdown = await scriptFiles.read(target);
      if (!isCurrent() || dirty.current) return;
      const unchanged = markdown === savedMarkdown.current && latest.current.doc?.path === target;
      if (unchanged) return;
      savedMarkdown.current = markdown;
      setDoc(docFromMarkdown(target, markdown));
      setSaveState("saved");
      setLoadError(null);
    } catch (caught) {
      if (!isCurrent()) return;
      setDoc(null);
      setLoadError(errorMessage(caught));
    }
  }, []);

  useEffect(() => {
    if (path === null) {
      setDoc(null);
      return;
    }
    let current = true;
    const isCurrent = () => current;
    void load(path, isCurrent);
    // Coming back to the window picks up edits made elsewhere, such as in Obsidian.
    const reload = () => void load(path, isCurrent);
    const save = () => void flush();
    window.addEventListener("focus", reload);
    window.addEventListener("blur", save);
    return () => {
      current = false;
      window.removeEventListener("focus", reload);
      window.removeEventListener("blur", save);
    };
  }, [path, load, flush]);

  const edit = useCallback(
    (change: (doc: ScriptDoc) => ScriptDoc) => {
      setDoc((current) => (current === null ? null : change(current)));
      dirty.current = true;
      setSaveState("edited");
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush],
  );

  const editSections = useCallback(
    (change: (sections: Section[]) => Section[]) => {
      edit((current) => ({ ...current, sections: change(current.sections) }));
    },
    [edit],
  );

  const setPlainBody = useCallback(
    (plainBody: string) => edit((current) => ({ ...current, plainBody })),
    [edit],
  );

  /** Switches view, carrying the text across so both views show the same script. */
  const setMode = useCallback(
    (next: ViewMode) => {
      if (next === latest.current.mode) return;
      setDoc((current) => {
        if (current === null) return null;
        if (next === "plain") return { ...current, plainBody: bodyFromSections(current.sections) };
        const targets = current.sections.map((section) => section.targetMinutes);
        const done = doneSectionNames(current.sections);
        const notes = notesFromSections(current.sections);
        const sections = sectionsFromBody(current.plainBody, targets, done, notes);
        return { ...current, sections: attachFixes(sections, fixesFromSections(current.sections)) };
      });
      setStoredMode(next);
    },
    [setStoredMode],
  );

  return { doc, mode, saveState, loadError, edit, editSections, setPlainBody, setMode, flush };
}
