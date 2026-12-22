import { SECTION_TARGET_MINUTES, newSection, type Section } from "./scriptModel";

export type SectionPatch = Partial<Omit<Section, "id">>;

export function updateSection(sections: Section[], id: string, patch: SectionPatch): Section[] {
  return sections.map((section) => (section.id === id ? { ...section, ...patch } : section));
}

export function addSection(sections: Section[]): Section[] {
  return [...sections, newSection(`Section ${sections.length + 1}`, SECTION_TARGET_MINUTES)];
}

/** Removes a section. The first one is the intro, and it stays. */
export function removeSection(sections: Section[], id: string): Section[] {
  return sections.filter((section, index) => index === 0 || section.id !== id);
}

/** Moves a section one place. The intro stays first: it does not move, and nothing moves above it. */
export function moveSection(sections: Section[], id: string, direction: -1 | 1): Section[] {
  const from = sections.findIndex((section) => section.id === id);
  const to = from + direction;
  if (from < 1 || to < 1 || to >= sections.length) return sections;
  const moved = [...sections];
  [moved[from], moved[to]] = [moved[to], moved[from]];
  return moved;
}
