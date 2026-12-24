import type { CSSProperties } from "react";
import { DEFAULT_OPENING, formatTime, LONGEST_OPENING, moveOpening, type OpeningSeconds } from "../script/timing";

type OpeningPanelProps = {
  opening: OpeningSeconds;
  /** Where the panel's top left corner goes in the window. */
  place: { top: number; left: number };
  onChange: (opening: OpeningSeconds) => void;
};

const SLIDERS = [
  { key: "first", label: "First color ends at", color: "var(--t-first30)" },
  { key: "second", label: "Second color ends at", color: "var(--t-first60)" },
] as const;

/** Two sliders that set where the opening colors end, to the second. */
export function OpeningPanel({ opening, place, onChange }: OpeningPanelProps) {
  const isDefault = opening.first === DEFAULT_OPENING.first && opening.second === DEFAULT_OPENING.second;

  return (
    <div className="opening-panel" role="dialog" aria-label="Opening colors" style={place}>
      {SLIDERS.map(({ key, label, color }) => {
        const filled = `${(opening[key] / LONGEST_OPENING) * 100}%`;
        const style: CSSProperties & Record<`--${string}`, string> = { "--fill": color, "--filled": filled };
        return (
          <label key={key}>
            <span className="opening-label">
              {label}
              <strong>{formatTime(opening[key])}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={LONGEST_OPENING}
              step={1}
              value={opening[key]}
              aria-valuetext={formatTime(opening[key])}
              style={style}
              onChange={(event) => onChange(moveOpening(opening, key, Number(event.target.value)))}
            />
          </label>
        );
      })}
      <button type="button" className="link-button" disabled={isDefault} onClick={() => onChange(DEFAULT_OPENING)}>
        Reset to {formatTime(DEFAULT_OPENING.first)} and {formatTime(DEFAULT_OPENING.second)}
      </button>
    </div>
  );
}
