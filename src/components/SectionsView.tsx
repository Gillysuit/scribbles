import { scriptFiles } from "../script/scriptFiles";
import { sectionName, type Section } from "../script/scriptModel";
import { addSection, moveSection, removeSection, updateSection } from "../script/sectionEdits";
import { openingRanges, secondsForWords, type OpeningSeconds } from "../script/timing";
import { Scratchpad } from "./Scratchpad";
import { SectionCard } from "./SectionCard";

type SectionsViewProps = {
  sections: Section[];
  stats: { words: number; wordsBefore: number }[];
  wpm: number;
  opening: OpeningSeconds;
  onEdit: (change: (sections: Section[]) => Section[]) => void;
  onActivate: (index: number) => void;
};

/** The script as a stack of section pages. */
export function SectionsView({ sections, stats, wpm, opening, onEdit, onActivate }: SectionsViewProps) {
  async function handleRemove(section: Section, index: number) {
    const name = sectionName(section.title, index);
    const words = stats[index].words;
    const contents = [
      words > 0 ? `${words} ${words === 1 ? "word" : "words"}` : "",
      section.notes.trim() !== "" ? "scratchpad" : "",
    ].filter((part) => part !== "");
    const sure =
      contents.length === 0 ||
      (await scriptFiles.confirm(`Delete "${name}" and its ${contents.join(" and ")}?`));
    if (sure) onEdit((current) => removeSection(current, section.id));
  }

  return (
    <>
      {sections.map((section, index) => (
        <div key={section.id} className={section.collapsed ? "section-row is-collapsed" : "section-row"}>
          <SectionCard
            section={section}
            name={sectionName(section.title, index)}
            words={stats[index].words}
            seconds={secondsForWords(stats[index].words, wpm)}
            startSeconds={secondsForWords(stats[index].wordsBefore, wpm)}
            ranges={openingRanges(section.text, stats[index].wordsBefore, wpm, opening)}
            isIntro={index === 0}
            canMoveUp={index > 1}
            canMoveDown={index < sections.length - 1}
            onChange={(patch) => onEdit((current) => updateSection(current, section.id, patch))}
            onMove={(direction) => onEdit((current) => moveSection(current, section.id, direction))}
            onRemove={() => void handleRemove(section, index)}
            onActivate={() => onActivate(index)}
          />
          {!section.collapsed && (
            <Scratchpad
              name={sectionName(section.title, index)}
              notes={section.notes}
              onChange={(notes) => onEdit((current) => updateSection(current, section.id, { notes }))}
              onActivate={() => onActivate(index)}
            />
          )}
        </div>
      ))}
      <button type="button" className="button add-section" onClick={() => onEdit(addSection)}>
        + Add section
      </button>
    </>
  );
}
