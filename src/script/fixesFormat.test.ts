import { describe, expect, it } from "vitest";
import { newFix } from "./fixes";
import { essayFromMarkdown, parseScript, serializeScript } from "./markdown";

const essay = "Hook.\n\n## Two\n\nAgain. More.\n\nAgain.\n";
const markdown = `${essay}\n---\n\n# Scratchpad\n\n## Two\n\n- note\n\n---\n\n# Fixes\n\n## Intro\n\n> Hook.\n\n## Two\n\n> More.\n>\n> Again.\n\nfix transition\n`;

const marked = (file: string) =>
  parseScript(file).sections.map(({ text, fixes }) =>
    fixes.map((fix) => [text.slice(fix.start, fix.end), fix.comment, fix.start]),
  );

describe("fixes in the file", () => {
  it("reads highlights and leaves the essay clean", () => {
    expect(marked(markdown)).toEqual([[["Hook.", "", 0]], [["More.\n\nAgain.", "fix transition", 7]]]);
    expect(essayFromMarkdown(markdown)).toBe(essay);
    expect(parseScript(markdown).sections[1].notes).toBe("- note");
  });

  it("writes them back unchanged, in both views", () => {
    expect(serializeScript(parseScript(markdown))).toBe(markdown);
    expect(serializeScript(parseScript(markdown), essay)).toBe(markdown);
  });

  it("tells repeated sentences apart", () => {
    const script = parseScript(essay);
    script.sections[1].fixes = [newFix(14, 20)];
    expect(marked(serializeScript(script))[1]).toEqual([["Again.", "", 14]]);
  });

  it("survives comments and notes that look like the format", () => {
    const script = parseScript(essay);
    const tricky = "> no\n## Two\n\\## x\n---\n# Fixes\n\n## y\n<!-- match 2 -->";
    script.sections[1].fixes = [newFix(0, 6, tricky)];
    script.sections[1].notes = tricky;
    const file = serializeScript(script);
    expect(marked(file)[1]).toEqual([["Again.", tricky, 0]]);
    expect(parseScript(file).sections[1].notes).toBe(tricky);
  });

  it("finds a highlight again after its section is renamed elsewhere", () => {
    expect(marked(markdown.replace("## Two\n\nAgain", "## New\n\nAgain"))[1]).toHaveLength(1);
  });

  it("turns a highlight into a note when its text was rewritten elsewhere", () => {
    const { sections } = parseScript(markdown.replace("Again. More.", "Again. Other."));
    expect(sections[1].fixes).toEqual([]);
    expect(sections[1].notes).toBe('- note\n- Fix: "More. Again." fix transition');
  });

  it("leaves an essay's own Fixes heading alone", () => {
    const own = "Hook.\n\n---\n\n# Fixes\n\nwords\n";
    expect(essayFromMarkdown(own)).toBe(own);
  });
});
