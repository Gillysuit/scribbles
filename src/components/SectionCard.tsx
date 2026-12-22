import { sectionElementId } from "../script/focusSection";
import type { Section } from "../script/scriptModel";
import type { SectionPatch } from "../script/sectionEdits";
import { formatTime, type MarkRange } from "../script/timing";
import { MarkedTextarea } from "./MarkedTextarea";
import { NumberField } from "./NumberField";

type SectionCardProps = {
  section: Section;
  /** The section's title, or a stand-in when it has none. */
  name: string;
  words: number;
  seconds: number;
  startSeconds: number;
  ranges: MarkRange[];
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
  const { section, name, words, seconds, startSeconds, ranges, onChange, onMove } = props;

  return (
    <section className="section-card" id={sectionElementId(section.id)} onFocus={props.onActivate}>
      <header className="section-head">
        <span className="section-start" title="When this section starts in the video">
          {formatTime(startSeconds)}
        </span>
        <input
          className="section-title"
          aria-label="Section title"
          value={section.title}
          placeholder={name}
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
            onClick={props.onRemove}
          >
            ✕
          </button>
        </span>
      </header>
      <MarkedTextarea
        label={`${name} text`}
        value={section.text}
        ranges={ranges}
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
