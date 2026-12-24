import type { OpeningSeconds } from "../script/timing";
import { NumberField } from "./NumberField";

type OpeningLegendProps = {
  opening: OpeningSeconds;
  wpm: number;
  onChange: (opening: OpeningSeconds) => void;
};

/** What the opening colors mean, and where each one ends. */
export function OpeningLegend({ opening, wpm, onChange }: OpeningLegendProps) {
  const rows = [
    { key: "first", label: "First", swatch: "swatch-first30" },
    { key: "second", label: "Up to", swatch: "swatch-first60" },
  ] as const;

  return (
    <ul className="binder-legend">
      {rows.map(({ key, label, swatch }) => (
        <li key={key} title="Where this color ends, in seconds. 0 turns it off.">
          <span className={`swatch ${swatch}`} />
          <span className="binder-legend-label">{label}</span>
          <NumberField
            label={key === "first" ? "First color ends at, in seconds" : "Second color ends at, in seconds"}
            value={opening[key]}
            min={0}
            max={600}
            step={5}
            onCommit={(seconds) => onChange({ ...opening, [key]: seconds })}
          />
          s
          <span className="binder-time">{Math.round((wpm * opening[key]) / 60)} words</span>
        </li>
      ))}
    </ul>
  );
}
