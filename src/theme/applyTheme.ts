import { FIX_COLORS } from "../script/marks";
import { fixColors } from "./fixColors";
import type { ThemeColors } from "./themes";

/** Relative luminance of a "#rrggbb" color, from 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function isDark(hex: string): boolean {
  return luminance(hex) < 0.2;
}

/** Black or white, whichever reads better on the given color. */
export function readableOn(hex: string): string {
  const level = luminance(hex);
  const contrastWithWhite = 1.05 / (level + 0.05);
  const contrastWithBlack = (level + 0.05) / 0.05;
  return contrastWithWhite >= contrastWithBlack ? "#ffffff" : "#16181b";
}

/** Hands the theme's colors to the stylesheet, which mixes the rest from them. */
export function applyTheme(colors: ThemeColors): void {
  const root = document.documentElement;
  const scheme = isDark(colors.background) ? "dark" : "light";
  root.dataset.scheme = scheme;
  root.style.colorScheme = scheme;
  root.style.setProperty("--t-bg", colors.background);
  root.style.setProperty("--t-page", colors.page);
  root.style.setProperty("--t-text", colors.text);
  root.style.setProperty("--t-accent", colors.accent);
  root.style.setProperty("--t-first30", colors.first30);
  root.style.setProperty("--t-first60", colors.first60);
  fixColors([colors.first30, colors.first60], FIX_COLORS).forEach((color, index) => {
    root.style.setProperty(`--t-fix${index}`, color);
  });
  root.style.setProperty("--select-text", readableOn(colors.accent));
}
