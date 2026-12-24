import { useEffect, useRef, useState } from "react";
import { formatTime, type OpeningSeconds } from "../script/timing";
import { OpeningPanel } from "./OpeningPanel";

type OpeningLegendProps = {
  opening: OpeningSeconds;
  wpm: number;
  onChange: (opening: OpeningSeconds) => void;
};

/** Room the panel needs, so it stays on screen when the legend sits low in the window. */
const PANEL_HEIGHT = 160;

/** What the opening colors mean. Clicking it opens the sliders that change them. */
export function OpeningLegend({ opening, wpm, onChange }: OpeningLegendProps) {
  const button = useRef<HTMLButtonElement>(null);
  const [place, setPlace] = useState<{ top: number; left: number } | null>(null);
  const isOpen = place !== null;
  const words = (seconds: number) => `${Math.round((wpm * seconds) / 60)} words`;

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPlace(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  function open() {
    const frame = button.current?.getBoundingClientRect();
    if (frame === undefined) return;
    setPlace({ top: Math.min(frame.bottom + 4, window.innerHeight - PANEL_HEIGHT), left: frame.left + 10 });
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        className="binder-legend"
        aria-expanded={isOpen}
        title="Change where the opening colors end"
        onClick={open}
      >
        <span className="binder-legend-row">
          <span className="swatch swatch-first30" />
          First {formatTime(opening.first)}
          <span className="binder-time">{words(opening.first)}</span>
        </span>
        <span className="binder-legend-row">
          <span className="swatch swatch-first60" />
          Up to {formatTime(opening.second)}
          <span className="binder-time">{words(opening.second)}</span>
        </span>
      </button>
      {isOpen && (
        <>
          <button
            type="button"
            className="theme-dismiss"
            aria-label="Close opening colors"
            onClick={() => setPlace(null)}
          />
          <OpeningPanel opening={opening} place={place} onChange={onChange} />
        </>
      )}
    </>
  );
}
