import type { KeyboardEvent, ReactNode, Ref } from "react";
import type { Mark } from "../script/marks";

type MarkedTextareaProps = {
  id?: string;
  label: string;
  value: string;
  /** The stretches to color, in order and not overlapping. */
  marks: Mark[];
  placeholder: string;
  textareaRef?: Ref<HTMLTextAreaElement>;
  onChange: (value: string, textarea: HTMLTextAreaElement) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onClick?: () => void;
  /** Anything to float over the text. */
  children?: ReactNode;
};

function coloredPieces(value: string, marks: Mark[]): ReactNode[] {
  const pieces: ReactNode[] = [];
  let cursor = 0;
  for (const mark of marks) {
    pieces.push(value.slice(cursor, mark.start));
    pieces.push(
      <span key={mark.start} className={mark.className} data-fix={mark.fixId}>
        {value.slice(mark.start, mark.end)}
      </span>,
    );
    cursor = mark.end;
  }
  pieces.push(value.slice(cursor));
  return pieces;
}

/**
 * A textarea that grows with its text and colors stretches of it: the video's
 * first 30 seconds and first minute, and highlights to fix.
 *
 * The color is drawn by a hidden copy of the text that sits behind the textarea
 * in the same grid cell. The copy also sets the height, so the textarea never scrolls.
 */
export function MarkedTextarea(props: MarkedTextareaProps) {
  const { id, label, value, marks, placeholder, onChange, onKeyDown } = props;

  return (
    <div className="marked">
      <div className="marked-backdrop" aria-hidden="true">
        {coloredPieces(value, marks)}
        {/* Keeps the height of a trailing empty line. */}
        {" "}
      </div>
      <textarea
        ref={props.textareaRef}
        id={id}
        aria-label={label}
        value={value}
        placeholder={placeholder}
        spellCheck
        onChange={(event) => onChange(event.target.value, event.target)}
        onKeyDown={onKeyDown}
        onClick={props.onClick}
      />
      {props.children}
    </div>
  );
}
