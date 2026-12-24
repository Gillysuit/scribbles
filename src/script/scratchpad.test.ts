import { describe, expect, it } from "vitest";
import { bodyFromSections, parseScript, serializeScript } from "./markdown";
import { splitScratchpad } from "./scratchpad";
import { newSection } from "./scriptModel";

const markdown =
  "Hook.\n\n## Two\n\nMore.\n\n---\n\n# Scratchpad\n\n## Intro\n\n- open cold\n\n## Two\n\n1. worktrees\n2. reviews\n";

const notes = (text: string) => parseScript(text).sections.map((section) => section.notes);

describe("scratchpad", () => {
  it("reads each section's notes and keeps them out of the script", () => {
    const { sections } = parseScript(markdown);
    expect(sections.map((section) => section.text)).toEqual(["Hook.", "More."]);
    expect(notes(markdown)).toEqual(["- open cold", "1. worktrees\n2. reviews"]);
  });

  it("writes them back unchanged, in both views", () => {
    const script = parseScript(markdown);
    expect(serializeScript(script)).toBe(markdown);
    expect(serializeScript(script, bodyFromSections(script.sections))).toBe(markdown);
  });

  it("puts a new section above every note, so the essay copies clean", () => {
    const script = parseScript(markdown);
    script.sections.push({ ...newSection("Three", 3), text: "New words.", notes: "new note" });
    const [essay, rest] = serializeScript(script).split("\n---\n");
    expect(essay).toBe("Hook.\n\n## Two\n\nMore.\n\n## Three\n\nNew words.\n");
    expect(rest).toContain("## Three\n\nnew note");
  });

  it("follows a section that is moved or renamed", () => {
    const script = parseScript("Hook.\n\n## A\n\na\n\n## B\n\nb\n\n---\n\n# Scratchpad\n\n## A\n\nnote a\n");
    const [intro, a, b] = script.sections;
    script.sections = [intro, b, { ...a, title: "New" }];
    expect(notes(serializeScript(script))).toEqual(["", "", "note a"]);
  });

  it("leaves a script that has a plain rule alone", () => {
    expect(splitScratchpad("One.\n\n---\n\nTwo.\n")).toEqual({ body: "One.\n\n---\n\nTwo.\n", scratchpad: [] });
  });

  it("survives notes that look like headings or rules", () => {
    const script = parseScript(markdown);
    script.sections[1].notes = "## Two\n\\## x\n---\n# Scratchpad";
    expect(notes(serializeScript(script))).toEqual(["- open cold", "## Two\n\\## x\n---\n# Scratchpad"]);
  });

  it("keeps notes apart when sections share a name", () => {
    const script = parseScript("Hook.\n\n## Same\n\na\n\n## Same\n\nb\n");
    script.sections[2].notes = "second";
    expect(notes(serializeScript(script))).toEqual(["", "", "second"]);
  });

  it("keeps the notes of an untitled intro with no text yet", () => {
    const script = parseScript("");
    script.sections = [{ ...newSection("", 1), notes: "idea" }, newSection("Two", 3)];
    expect(notes(serializeScript(script))).toEqual(["idea", ""]);
  });

  it("moves notes to the first section when their heading is gone", () => {
    expect(notes(markdown.replace("## Two\n\nMore", "## Renamed\n\nMore"))).toEqual([
      '- open cold\n\nFrom "Two":\n1. worktrees\n2. reviews',
      "",
    ]);
  });
});
