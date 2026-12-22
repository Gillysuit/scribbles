import type { Section } from "../script/scriptStorage";
import { formatTime, type OpeningMarks } from "../script/timing";
import type { SectionPatch } from "../script/useScript";
import { MarkedTextarea } from "./MarkedTextarea";
import { NumberField } from "./NumberField";

type SectionCardProps = {
  section: Section;
  words: number;
  seconds: number;
  startSeconds: number;
  marks: OpeningMarks;
  isFirst: boolean;
  isLast: boolean;
  isOnly: boolean;
  onChange: (patch: SectionPatch) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  onActivate: () => void;
};

function targetChip(seconds: number, targetSeconds: number) {
  const difference = Math.round(seconds) - Math.round(targetSeconds);
  if (difference > 0) {
    return <span className="chip chip-over">{formatTime(difference)} over</span>;
  }
  if (difference < 0) {
    return <span className="chip">{formatTime(-difference)} left</span>;
  }
  return <span className="chip">on target</span>;
}

export function SectionCard(props: SectionCardProps) {
  const { section, words, seconds, startSeconds, marks, onChange, onMove, onRemove } = props;
  const name = section.title || "Untitled section";

  function handleRemove() {
    if (words === 0 || window.confirm(`Delete "${name}" and its ${words} words?`)) {
      onRemove();
    }
  }

  return (
    <section className="section-card" id={`section-${section.id}`} onFocus={props.onActivate}>
      <header className="section-head">
        <span className="section-start" title="When this section starts in the video">
          {formatTime(startSeconds)}
        </span>
        <input
          className="section-title"
          aria-label="Section title"
          value={section.title}
          placeholder="Section title"
          onChange={(event) => onChange({ title: event.target.value })}
        />
        <span className="section-actions">
          <button
            type="button"
            className="icon-button"
            aria-label={`Move ${name} up`}
            disabled={props.isFirst}
            onClick={() => onMove(-1)}
          >
            ↑
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={`Move ${name} down`}
            disabled={props.isLast}
            onClick={() => onMove(1)}
          >
            ↓
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={`Delete ${name}`}
            disabled={props.isOnly}
            onClick={handleRemove}
          >
            ✕
          </button>
        </span>
      </header>
      <MarkedTextarea
        label={`${name} text`}
        value={section.text}
        marks={marks}
        placeholder="Write this section…"
        onChange={(text) => onChange({ text })}
      />
      <footer className="section-foot">
        <span className="section-stats">
          <strong>{formatTime(seconds)}</strong>
          {words.toLocaleString()} {words === 1 ? "word" : "words"}
        </span>
        <span className="section-target">
          {words > 0 && targetChip(seconds, section.targetMinutes * 60)}
          <label>
            Aim
            <NumberField
              label={`Target minutes for ${name}`}
              value={section.targetMinutes}
              min={0.25}
              max={60}
              step={0.5}
              onCommit={(targetMinutes) => onChange({ targetMinutes })}
            />
            min
          </label>
        </span>
      </footer>
    </section>
  );
}
