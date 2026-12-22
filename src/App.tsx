import { useState } from "react";
import { Binder } from "./components/Binder";
import { SectionCard } from "./components/SectionCard";
import { SummaryBar } from "./components/SummaryBar";
import { countWords, openingMarks, secondsForWords } from "./script/timing";
import { useScript } from "./script/useScript";

function showSection(id: string) {
  const card = document.getElementById(`section-${id}`);
  card?.scrollIntoView({ block: "start", behavior: "smooth" });
  card?.querySelector("textarea")?.focus({ preventScroll: true });
}

export function App() {
  const { script, actions } = useScript();
  const { wpm, sections } = script;
  const [activeId, setActiveId] = useState<string | null>(null);

  const wordCounts = sections.map((section) => countWords(section.text));
  const wordsBefore = wordCounts.map((_, index) =>
    wordCounts.slice(0, index).reduce((sum, words) => sum + words, 0),
  );
  const totalWords = wordCounts.reduce((sum, words) => sum + words, 0);
  const scriptText = sections
    .map((section) => section.text.trim())
    .filter((text) => text !== "")
    .join("\n\n");

  return (
    <div className="app">
      <SummaryBar
        title={script.title}
        wpm={wpm}
        totalWords={totalWords}
        totalSeconds={secondsForWords(totalWords, wpm)}
        scriptText={scriptText}
        onTitleChange={actions.setTitle}
        onWpmChange={actions.setWpm}
      />
      <Binder
        rows={sections.map((section, index) => ({
          id: section.id,
          title: section.title,
          seconds: secondsForWords(wordCounts[index], wpm),
        }))}
        activeId={activeId}
        wpm={wpm}
        onSelect={showSection}
      />
      <main className="sections">
        {sections.map((section, index) => (
          <SectionCard
            key={section.id}
            section={section}
            words={wordCounts[index]}
            seconds={secondsForWords(wordCounts[index], wpm)}
            startSeconds={secondsForWords(wordsBefore[index], wpm)}
            marks={openingMarks(section.text, wordsBefore[index], wpm)}
            isFirst={index === 0}
            isLast={index === sections.length - 1}
            isOnly={sections.length === 1}
            onChange={(patch) => actions.updateSection(section.id, patch)}
            onMove={(direction) => actions.moveSection(section.id, direction)}
            onRemove={() => actions.removeSection(section.id)}
            onActivate={() => setActiveId(section.id)}
          />
        ))}
        <button type="button" className="button add-section" onClick={actions.addSection}>
          + Add section
        </button>
      </main>
    </div>
  );
}
