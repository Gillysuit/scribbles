import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { useStoredState } from "../script/useStoredState";
import { applyTheme } from "./applyTheme";
import { SLATE_DARK, SLATE_LIGHT, THEMES, type ThemeColors } from "./themes";

export const AUTO_THEME_ID = "auto";
export const CUSTOM_THEME_ID = "custom";

type ThemeChoice = {
  /** A theme's id, or "auto" or "custom". */
  id: string;
  /** The colors the Custom theme uses. */
  custom: ThemeColors;
};

const HEX = /^#[0-9a-f]{6}$/i;
const COLOR_KEYS = ["background", "page", "text", "accent", "first30", "first60"] as const;

function isThemeChoice(value: unknown): value is ThemeChoice {
  if (typeof value !== "object" || value === null) return false;
  if (!("id" in value) || typeof value.id !== "string") return false;
  if (!("custom" in value) || typeof value.custom !== "object" || value.custom === null) return false;
  const custom: Record<string, unknown> = { ...value.custom };
  return COLOR_KEYS.every((key) => {
    const color = custom[key];
    return typeof color === "string" && HEX.test(color);
  });
}

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function subscribeToSystemScheme(onChange: () => void): () => void {
  darkQuery.addEventListener("change", onChange);
  return () => darkQuery.removeEventListener("change", onChange);
}

function colorsOnly(colors: ThemeColors): ThemeColors {
  const { background, page, text, accent, first30, first60 } = colors;
  return { background, page, text, accent, first30, first60 };
}

/** The chosen theme, remembered between launches and applied to the page. */
export function useTheme() {
  const [choice, setChoice] = useStoredState<ThemeChoice>(
    "video-script-editor.theme",
    { id: AUTO_THEME_ID, custom: colorsOnly(SLATE_DARK) },
    isThemeChoice,
  );
  const systemIsDark = useSyncExternalStore(subscribeToSystemScheme, () => darkQuery.matches);

  let colors: ThemeColors = systemIsDark ? SLATE_DARK : SLATE_LIGHT;
  if (choice.id === CUSTOM_THEME_ID) colors = choice.custom;
  const named = THEMES.find((theme) => theme.id === choice.id);
  if (named !== undefined) colors = named;

  const { background, page, text, accent, first30, first60 } = colors;
  useLayoutEffect(() => {
    applyTheme({ background, page, text, accent, first30, first60 });
  }, [background, page, text, accent, first30, first60]);

  const selectTheme = useCallback(
    (id: string) => setChoice({ id, custom: choice.custom }),
    [choice.custom, setChoice],
  );

  /** Changing one color switches to Custom, starting from the colors on screen. */
  const setCustomColor = useCallback(
    (key: keyof ThemeColors, value: string) => {
      const base = { background, page, text, accent, first30, first60 };
      setChoice({ id: CUSTOM_THEME_ID, custom: { ...base, [key]: value } });
    },
    [background, page, text, accent, first30, first60, setChoice],
  );

  return { themeId: choice.id, colors, customColors: choice.custom, selectTheme, setCustomColor };
}
