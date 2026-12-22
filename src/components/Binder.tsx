import { formatTime } from "../script/timing";

export type BinderRow = {
  id: string;
  title: string;
  seconds: number;
};

type BinderProps = {
  rows: BinderRow[];
  activeId: string | null;
  wpm: number;
  onSelect: (id: string) => void;
};

/** The section list down the left side, with each section's reading time. */
export function Binder({ rows, activeId, wpm, onSelect }: BinderProps) {
  return (
    <nav className="binder" aria-label="Sections">
      <h2 className="binder-heading">Sections</h2>
      <ul className="binder-list">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              className="binder-row"
              aria-current={row.id === activeId ? "true" : undefined}
              onClick={() => onSelect(row.id)}
            >
              <span className="binder-title">{row.title || "Untitled section"}</span>
              <span className="binder-time">{formatTime(row.seconds)}</span>
            </button>
          </li>
        ))}
      </ul>
      <h2 className="binder-heading">Opening</h2>
      <ul className="binder-legend">
        <li>
          <span className="swatch swatch-first30" />
          First 0:30
          <span className="binder-time">{Math.round(wpm / 2)} words</span>
        </li>
        <li>
          <span className="swatch swatch-first60" />
          Up to 1:00
          <span className="binder-time">{Math.round(wpm)} words</span>
        </li>
      </ul>
    </nav>
  );
}
