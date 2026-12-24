import { describe, expect, it } from "vitest";
import { bulletsToMarkdown, continueList, showBullets, startBullet, type TextEdit } from "./listEditing";

/** Applies an edit at the "|" in the text and marks where the cursor lands. */
function press(edit: (value: string, start: number, end: number) => TextEdit | null, marked: string) {
  const at = marked.indexOf("|");
  const value = marked.replace("|", "");
  const change = edit(value, at, at);
  if (change === null) return null;
  const next = value.slice(0, change.from) + change.insert + value.slice(change.to);
  return `${next.slice(0, change.caret)}|${next.slice(change.caret)}`;
}

describe("bullets", () => {
  it("shows markdown bullets and saves them back as markdown", () => {
    const markdown = "- one\n  - two\na - b\n1. three";
    expect(showBullets(markdown)).toBe("• one\n  • two\na - b\n1. three");
    expect(bulletsToMarkdown(showBullets(markdown))).toBe(markdown);
  });

  it("turns a dash and a space at the start of a line into a bullet", () => {
    expect(press(startBullet, "a\n-|")).toBe("a\n• |");
    expect(press(startBullet, "a -|")).toBeNull();
  });
});

describe("continueList", () => {
  it("starts the next bullet or number", () => {
    expect(press(continueList, "• one|")).toBe("• one\n• |");
    expect(press(continueList, "9. nine|")).toBe("9. nine\n10. |");
    expect(press(continueList, "  1) in|")).toBe("  1) in\n  2) |");
  });

  it("splits an item at the cursor", () => {
    expect(press(continueList, "• one| two")).toBe("• one\n• | two");
  });

  it("renumbers the items below", () => {
    expect(press(continueList, "1. a|\n2. b\n3. c\n\n7. d")).toBe("1. a\n2. |\n3. b\n4. c\n\n7. d");
  });

  it("ends the list on an empty item", () => {
    expect(press(continueList, "• one\n• |")).toBe("• one\n|");
    expect(press(continueList, "1. one\n2. |\nafter")).toBe("1. one\n|\nafter");
  });

  it("leaves ordinary lines alone", () => {
    expect(press(continueList, "plain|")).toBeNull();
    expect(press(continueList, "|• one")).toBeNull();
  });
});
