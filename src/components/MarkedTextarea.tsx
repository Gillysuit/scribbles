import type { OpeningMarks } from "../script/timing";

type MarkedTextareaProps = {
  label: string;
  value: string;
  marks: OpeningMarks;
  placeholder: string;
  onChange: (value: string) => void;
};

/**
 * A textarea that grows with its text and tints the words that fall in the
 * video's first 30 seconds and first minute.
 *
 * The tint is drawn by a hidden copy of the text that sits behind the textarea
 * in the same grid cell. The copy also sets the height, so the textarea never scrolls.
 */
export function MarkedTextarea({ label, value, marks, placeholder, onChange }: MarkedTextareaProps) {
  const { first30End, first60End } = marks;

  return (
    <div className="marked">
      <div className="marked-backdrop" aria-hidden="true">
        <span className="mark-first30">{value.slice(0, first30End)}</span>
        <span className="mark-first60">{value.slice(first30End, first60End)}</span>
        {value.slice(first60End)}
        {/* Keeps the height of a trailing empty line. */}
        {" "}
      </div>
      <textarea
        aria-label={label}
        value={value}
        placeholder={placeholder}
        spellCheck
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
