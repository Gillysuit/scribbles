import { DEFAULT_WPM } from "./timing";

export type Section = {
  id: string;
  title: string;
  text: string;
  /** A heads-up length for the section, not a limit. */
  targetMinutes: number;
};

export type Script = {
  title: string;
  wpm: number;
  sections: Section[];
};

const STORAGE_KEY = "video-script-editor.script.v1";
export const INTRO_TARGET_MINUTES = 1;
export const SECTION_TARGET_MINUTES = 3;

export function newSection(title: string, targetMinutes: number): Section {
  return { id: crypto.randomUUID(), title, text: "", targetMinutes };
}

export function defaultScript(): Script {
  return {
    title: "",
    wpm: DEFAULT_WPM,
    sections: [
      newSection("Intro", INTRO_TARGET_MINUTES),
      newSection("Section 2", SECTION_TARGET_MINUTES),
    ],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSection(value: unknown): value is Section {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.text === "string" &&
    typeof value.targetMinutes === "number"
  );
}

function isScript(value: unknown): value is Script {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    typeof value.wpm === "number" &&
    Array.isArray(value.sections) &&
    value.sections.every(isSection)
  );
}

export function loadScript(): Script {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return defaultScript();
    const parsed: unknown = JSON.parse(raw);
    return isScript(parsed) && parsed.sections.length > 0 ? parsed : defaultScript();
  } catch {
    return defaultScript();
  }
}

export function saveScript(script: Script): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(script));
}
