import type { KeyboardEvent, ReactNode } from "react";
import type { MarkRange } from "../script/timing";

type MarkedTextareaProps = {
  id?: string;
  label: string;
  value: string;
  /** The stretches to tint, in order and not overlapping. */
  ranges: MarkRange[];
  placeholder: string;
  onChange: (value: string, textarea: HTMLTextAreaElement) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};

function tintedPieces(value: string, ranges: MarkRange[]): ReactNode[] {
  const pieces: ReactNode[] = [];
  let cursor = 0;
  for (const range of ranges) {
    pieces.push(value.slice(cursor, range.start));
    pieces.push(
      <span key={range.start} className={`mark-${range.tier}`}>
        {value.slice(range.start, range.end)}
      </span>,
    );
    cursor = range.end;
  }
  pieces.push(value.slice(cursor));
  return pieces;
}

/**
 * A textarea that grows with its text and tints the words that fall in the
 * video's first 30 seconds and first minute.
 *
 * The tint is drawn by a hidden copy of the text that sits behind the textarea
 * in the same grid cell. The copy also sets the height, so the textarea never scrolls.
 */
export function MarkedTextarea(props: MarkedTextareaProps) {
  const { id, label, value, ranges, placeholder, onChange, onKeyDown } = props;

  return (
    <div className="marked">
      <div className="marked-backdrop" aria-hidden="true">
        {tintedPieces(value, ranges)}
        {/* Keeps the height of a trailing empty line. */}
        {" "}
      </div>
      <textarea
        id={id}
        aria-label={label}
        value={value}
        placeholder={placeholder}
        spellCheck
        onChange={(event) => onChange(event.target.value, event.target)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
