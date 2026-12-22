import { useCallback, useEffect, useState } from "react";
import {
  SECTION_TARGET_MINUTES,
  loadScript,
  newSection,
  saveScript,
  type Script,
  type Section,
} from "./scriptStorage";

export type SectionPatch = Partial<Omit<Section, "id">>;

export type ScriptActions = {
  setTitle: (title: string) => void;
  setWpm: (wpm: number) => void;
  updateSection: (id: string, patch: SectionPatch) => void;
  addSection: () => void;
  removeSection: (id: string) => void;
  moveSection: (id: string, direction: -1 | 1) => void;
};

/** Holds the script and saves every change to the browser's local storage. */
export function useScript(): { script: Script; actions: ScriptActions } {
  const [script, setScript] = useState<Script>(loadScript);

  useEffect(() => {
    saveScript(script);
  }, [script]);

  const setTitle = useCallback((title: string) => {
    setScript((current) => ({ ...current, title }));
  }, []);

  const setWpm = useCallback((wpm: number) => {
    setScript((current) => ({ ...current, wpm }));
  }, []);

  const updateSection = useCallback((id: string, patch: SectionPatch) => {
    setScript((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id === id ? { ...section, ...patch } : section,
      ),
    }));
  }, []);

  const addSection = useCallback(() => {
    setScript((current) => ({
      ...current,
      sections: [
        ...current.sections,
        newSection(`Section ${current.sections.length + 1}`, SECTION_TARGET_MINUTES),
      ],
    }));
  }, []);

  const removeSection = useCallback((id: string) => {
    setScript((current) => ({
      ...current,
      sections: current.sections.filter((section) => section.id !== id),
    }));
  }, []);

  const moveSection = useCallback((id: string, direction: -1 | 1) => {
    setScript((current) => {
      const from = current.sections.findIndex((section) => section.id === id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= current.sections.length) return current;
      const sections = [...current.sections];
      [sections[from], sections[to]] = [sections[to], sections[from]];
      return { ...current, sections };
    });
  }, []);

  return {
    script,
    actions: { setTitle, setWpm, updateSection, addSection, removeSection, moveSection },
  };
}
