import { describe, expect, it } from "vitest";
import { newSection } from "./scriptModel";
import { moveSection, removeSection } from "./sectionEdits";

const sections = [newSection("Intro", 1), newSection("Two", 3), newSection("Three", 3)];
const titles = (list: typeof sections) => list.map((section) => section.title);

describe("moveSection", () => {
  it("swaps two sections after the intro", () => {
    expect(titles(moveSection(sections, sections[1].id, 1))).toEqual(["Intro", "Three", "Two"]);
    expect(titles(moveSection(sections, sections[2].id, -1))).toEqual(["Intro", "Three", "Two"]);
  });

  it("never moves the intro", () => {
    expect(moveSection(sections, sections[0].id, 1)).toBe(sections);
  });

  it("never moves a section above the intro", () => {
    expect(moveSection(sections, sections[1].id, -1)).toBe(sections);
  });

  it("leaves the last section where it is when moved down", () => {
    expect(moveSection(sections, sections[2].id, 1)).toBe(sections);
  });
});

describe("removeSection", () => {
  it("removes a section after the intro", () => {
    expect(titles(removeSection(sections, sections[1].id))).toEqual(["Intro", "Three"]);
  });

  it("keeps the intro", () => {
    expect(titles(removeSection(sections, sections[0].id))).toEqual(["Intro", "Two", "Three"]);
  });
});
