import { sectionElementId } from "../script/focusSection";
import { layerMarks } from "../script/marks";
import type { Section } from "../script/scriptModel";
import type { SectionPatch } from "../script/sectionEdits";
import { formatTime, type MarkRange } from "../script/timing";
import { useFixes } from "../script/useFixes";
import { FixPopover } from "./FixPopover";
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
  /** The first section. It stays first, so it has no move or delete buttons. */
  isIntro: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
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
  const { done, collapsed } = section;
  const fixes = useFixes(section, onChange);
  const { openFix } = fixes;
  const stats = (
    <span className="section-stats">
      <strong>{formatTime(seconds)}</strong>
      {words.toLocaleString()} {words === 1 ? "word" : "words"}
    </span>
  );
  const classes = ["section-card", done ? "is-done" : "", collapsed ? "is-collapsed" : ""];

  return (
    <section
      className={classes.join(" ").trim()}
      id={sectionElementId(section.id)}
      onFocus={props.onActivate}
    >
      <header className="section-head">
        <button
          type="button"
          className="icon-button"
          aria-expanded={!collapsed}
          aria-label={collapsed ? `Unfold ${name}` : `Fold ${name}`}
          onClick={() => onChange({ collapsed: !collapsed })}
        >
          {collapsed ? "▸" : "▾"}
        </button>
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
        {collapsed && stats}
        {/* Like "Viewed" on a code review: ticking it folds the section, and it can be unfolded again. */}
        <label className="section-done">
          <input
            type="checkbox"
            checked={done}
            onChange={(event) => onChange({ done: event.target.checked, collapsed: event.target.checked })}
          />
          Done
        </label>
        {!props.isIntro && (
          <span className="section-actions">
            <button
              type="button"
              className="icon-button"
              aria-label={`Move ${name} up`}
              disabled={!props.canMoveUp}
              onClick={() => onMove(-1)}
            >
              ↑
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={`Move ${name} down`}
              disabled={!props.canMoveDown}
              onClick={() => onMove(1)}
            >
              ↓
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={`Delete ${name}`}
              onClick={props.onRemove}
            >
              ✕
            </button>
          </span>
        )}
      </header>
      {!collapsed && (
        <>
          <MarkedTextarea
            label={`${name} text`}
            value={section.text}
            marks={layerMarks(ranges, section.fixes)}
            placeholder="Write this section…"
            textareaRef={fixes.textarea}
            onChange={fixes.changeText}
            onKeyDown={fixes.handleKeyDown}
            onClick={fixes.handleClick}
          >
            {openFix !== undefined && (
              <FixPopover
                fix={openFix}
                focus={fixes.focusComment}
                onComment={(comment) => fixes.setComment(openFix.id, comment)}
                onClose={() => fixes.close(openFix)}
                onDismiss={fixes.dismiss}
                onFixed={() => fixes.remove(openFix)}
              />
            )}
          </MarkedTextarea>
          <footer className="section-foot">
            <span className="section-tools">
              {stats}
              <button
                type="button"
                className="link-button"
                title="Highlight the selected text, or the sentence at the cursor (⌘⇧C)"
                onMouseDown={(event) => event.preventDefault()}
                onClick={fixes.highlight}
              >
                Highlight
              </button>
              {section.fixes.length > 0 && (
                <button type="button" className="link-button" title="Go to the next one" onClick={fixes.openNext}>
                  {section.fixes.length} to fix ›
                </button>
              )}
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
                  step={0.25}
                  onCommit={(targetMinutes) => onChange({ targetMinutes })}
                />
                min
              </label>
            </span>
          </footer>
        </>
      )}
    </section>
  );
}
