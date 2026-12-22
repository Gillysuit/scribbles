import { scriptFiles } from "../script/scriptFiles";
import { sectionName, type Section } from "../script/scriptModel";
import { addSection, moveSection, removeSection, updateSection } from "../script/sectionEdits";
import { openingRanges, secondsForWords } from "../script/timing";
import { SectionCard } from "./SectionCard";

type SectionsViewProps = {
  sections: Section[];
  stats: { words: number; wordsBefore: number }[];
  wpm: number;
  onEdit: (change: (sections: Section[]) => Section[]) => void;
  onActivate: (index: number) => void;
};

/** The script as a stack of section pages. */
export function SectionsView({ sections, stats, wpm, onEdit, onActivate }: SectionsViewProps) {
  async function handleRemove(section: Section, index: number) {
    const name = sectionName(section.title, index);
    const words = stats[index].words;
    const sure =
      words === 0 || (await scriptFiles.confirm(`Delete "${name}" and its ${words} words?`));
    if (sure) onEdit((current) => removeSection(current, section.id));
  }

  return (
    <>
      {sections.map((section, index) => (
        <SectionCard
          key={section.id}
          section={section}
          name={sectionName(section.title, index)}
          words={stats[index].words}
          seconds={secondsForWords(stats[index].words, wpm)}
          startSeconds={secondsForWords(stats[index].wordsBefore, wpm)}
          ranges={openingRanges(section.text, stats[index].wordsBefore, wpm)}
          isFirst={index === 0}
          isLast={index === sections.length - 1}
          isOnly={sections.length === 1}
          onChange={(patch) => onEdit((current) => updateSection(current, section.id, patch))}
          onMove={(direction) => onEdit((current) => moveSection(current, section.id, direction))}
          onRemove={() => void handleRemove(section, index)}
          onActivate={() => onActivate(index)}
        />
      ))}
      <button type="button" className="button add-section" onClick={() => onEdit(addSection)}>
        + Add section
      </button>
    </>
  );
}
