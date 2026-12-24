import { expect, it } from "vitest";
import { fixColors, hueDistance } from "./fixColors";
import { SLATE_DARK, THEMES } from "./themes";

it.each([...THEMES, SLATE_DARK].map((theme) => [theme.name, theme] as const))(
  "%s gets highlight colors unlike its opening tints",
  (_name, { first30, first60 }) => {
    const colors = fixColors([first30, first60], 3);
    for (const [index, color] of colors.entries()) {
      for (const other of [first30, first60, ...colors.slice(0, index)]) {
        expect(hueDistance(color, other)).toBeGreaterThan(28);
      }
    }
  },
);
