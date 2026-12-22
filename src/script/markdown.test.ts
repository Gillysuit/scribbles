import { describe, expect, it } from "vitest";
import { emptyFrontmatter, joinFrontmatter, splitFrontmatter } from "./frontmatter";
import { bodyFromSections, bodyRegions, parseScript, serializeScript } from "./markdown";

function shape(markdown: string) {
  return parseScript(markdown).sections.map(({ title, text, targetMinutes }) => ({
    title,
    text,
    targetMinutes,
  }));
}

describe("bodyRegions", () => {
  it("treats text before the first heading as the intro", () => {
    const body = "Hook line.\n\n## Part one\n\nBody text.\n";
    const regions = bodyRegions(body);
    expect(regions.map((region) => region.title)).toEqual(["", "Part one"]);
    expect(body.slice(regions[0].start, regions[0].end)).toBe("Hook line.\n\n");
    expect(body.slice(regions[1].start, regions[1].end)).toBe("\nBody text.\n");
  });

  it("has no untitled intro when the body opens with a heading", () => {
    expect(bodyRegions("\n## Intro\n\nHi.\n").map((region) => region.title)).toEqual(["Intro"]);
  });

  it("gives an empty body one empty section", () => {
    expect(bodyRegions("")).toEqual([{ title: "", start: 0, end: 0 }]);
  });

  it("only splits on level-two headings", () => {
    expect(bodyRegions("# Title\n\n### Small\n\ntext")).toHaveLength(1);
  });
});

describe("parseScript", () => {
  it("gives the first section 1 minute and the rest 3", () => {
    expect(shape("Hook.\n\n## Two\n\nMore.\n")).toEqual([
      { title: "", text: "Hook.", targetMinutes: 1 },
      { title: "Two", text: "More.", targetMinutes: 3 },
    ]);
  });

  it("reads section targets from the frontmatter", () => {
    const markdown = "---\nsection-minutes: [0.5, 5]\n---\n\n## A\n\none\n\n## B\n\ntwo\n";
    expect(shape(markdown).map((section) => section.targetMinutes)).toEqual([0.5, 5]);
  });

  it("reads section targets written as a block list", () => {
    const markdown = "---\nsection-minutes:\n  - 2\n  - 4\ntags: essay\n---\n## A\n\n## B\n";
    const { frontmatter } = splitFrontmatter(markdown);
    expect(frontmatter.targets).toEqual([2, 4]);
    expect(frontmatter.extra).toEqual(["tags: essay"]);
  });
});

describe("serializeScript", () => {
  it("writes a file that parses back to the same sections", () => {
    const markdown = "Hook.\n\n## Two\n\nLine one.\n\nLine two.\n";
    expect(serializeScript(parseScript(markdown))).toBe(markdown);
  });

  it("adds no frontmatter when every target is the default", () => {
    expect(serializeScript(parseScript("## Intro\n\nHi.\n"))).toBe("## Intro\n\nHi.\n");
  });

  it("keeps frontmatter it does not own, in order", () => {
    const markdown = "---\ntags:\n  - essay\nstatus: draft\n---\n\n## Intro\n\nHi.\n";
    expect(serializeScript(parseScript(markdown))).toBe(markdown);
  });

  it("writes custom targets as one frontmatter line", () => {
    const script = parseScript("## A\n\none\n\n## B\n\ntwo\n");
    script.sections[1].targetMinutes = 6;
    expect(serializeScript(script)).toBe(
      "---\nsection-minutes: [1, 6]\n---\n\n## A\n\none\n\n## B\n\ntwo\n",
    );
  });

  it("leaves out a blank untitled first section and its target", () => {
    const script = parseScript("## B\n\ntwo\n");
    script.sections.unshift({ ...script.sections[0], id: "x", title: "", text: " ", targetMinutes: 9 });
    expect(serializeScript(script)).toBe("## B\n\ntwo\n");
  });
});

describe("bodyFromSections", () => {
  it("names an untitled later section so it stays its own section", () => {
    const { sections } = parseScript("Hook.\n\n## Two\n\nMore.\n");
    sections[1].title = "";
    expect(bodyFromSections(sections)).toBe("Hook.\n\n## Untitled section\n\nMore.\n");
  });
});

describe("joinFrontmatter", () => {
  it("returns the body alone when there is nothing to put above it", () => {
    expect(joinFrontmatter({ ...emptyFrontmatter(), targets: [1, 3] }, "text\n")).toBe("text\n");
  });
});

describe("titles and thumbnails", () => {
  const markdown = [
    "---",
    "tags: essay",
    "titles:",
    '  - "Busy: the \\"cowrote\\" doc"',
    '  - "Do fewer things"',
    "thumbnails:",
    '  - "thumbnails/meeting.png"',
    "---",
    "",
    "## Intro",
    "",
    "Hi.",
    "",
  ].join("\n");

  it("reads them from the frontmatter, primary first", () => {
    const script = parseScript(markdown);
    expect(script.titles).toEqual(['Busy: the "cowrote" doc', "Do fewer things"]);
    expect(script.thumbnails).toEqual(["thumbnails/meeting.png"]);
    expect(script.extraFrontmatter).toEqual(["tags: essay"]);
  });

  it("writes them back unchanged", () => {
    expect(serializeScript(parseScript(markdown))).toBe(markdown);
  });

  it("reads plain and single-quoted list items", () => {
    const { frontmatter } = splitFrontmatter("---\ntitles:\n- Plain one\n- 'It''s two'\n---\nBody");
    expect(frontmatter.titles).toEqual(["Plain one", "It's two"]);
  });

  it("leaves out blank title options", () => {
    const script = parseScript("## Intro\n\nHi.\n");
    script.titles = ["", "  "];
    expect(serializeScript(script)).toBe("## Intro\n\nHi.\n");
  });

  it("keeps the typed body in plain view", () => {
    const script = parseScript(markdown);
    expect(serializeScript(script, "Typed   as is\n")).toContain("---\n\nTyped   as is\n");
  });
});

describe("done sections", () => {
  const markdown = '---\ndone-sections:\n  - "Intro"\n  - "Part two"\n---\n\nHook.\n\n## Part one\n\nA.\n\n## Part two\n\nB.\n';

  it("reads which sections are done, and starts them folded", () => {
    const { sections } = parseScript(markdown);
    expect(sections.map((section) => section.done)).toEqual([true, false, true]);
    expect(sections.map((section) => section.collapsed)).toEqual([true, false, true]);
  });

  it("writes them back by name, whether folded or not", () => {
    const script = parseScript(markdown);
    script.sections[0].collapsed = false;
    expect(serializeScript(script)).toBe(markdown);
  });

  it("writes nothing when no section is done", () => {
    const script = parseScript(markdown);
    for (const section of script.sections) section.done = false;
    expect(serializeScript(script)).toBe("Hook.\n\n## Part one\n\nA.\n\n## Part two\n\nB.\n");
  });
});
