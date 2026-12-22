import { useCallback } from "react";
import { useStoredState } from "./useStoredState";

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/** The scripts pinned in the sidebar, remembered by file path. */
export function usePins() {
  const [pinned, setPinned] = useStoredState<string[]>(
    "video-script-editor.pinned",
    [],
    isStringArray,
  );

  const toggle = useCallback(
    (path: string) => {
      setPinned(pinned.includes(path) ? pinned.filter((other) => other !== path) : [...pinned, path]);
    },
    [pinned, setPinned],
  );

  /** Keeps a script pinned when its file is renamed. */
  const rename = useCallback(
    (from: string, to: string) => {
      if (pinned.includes(from)) setPinned(pinned.map((path) => (path === from ? to : path)));
    },
    [pinned, setPinned],
  );

  return { pinned, toggle, rename };
}
