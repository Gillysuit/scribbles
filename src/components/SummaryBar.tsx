import { useState } from "react";
import { formatTime } from "../script/timing";
import { NumberField } from "./NumberField";

type SummaryBarProps = {
  title: string;
  wpm: number;
  totalWords: number;
  totalSeconds: number;
  scriptText: string;
  onTitleChange: (title: string) => void;
  onWpmChange: (wpm: number) => void;
};

/** The toolbar across the top: script title, total length, pace and copy. */
export function SummaryBar(props: SummaryBarProps) {
  const { title, wpm, totalWords, totalSeconds, scriptText } = props;
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(scriptText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <header className="summary-bar">
      <input
        className="script-title"
        aria-label="Script title"
        value={title}
        placeholder="Untitled script"
        onChange={(event) => props.onTitleChange(event.target.value)}
      />
      <span className="summary-total" title="Total reading time">
        <strong>{formatTime(totalSeconds)}</strong>
        {totalWords.toLocaleString()} {totalWords === 1 ? "word" : "words"}
      </span>
      <label className="summary-pace">
        <NumberField
          label="Words per minute"
          value={wpm}
          min={60}
          max={400}
          step={1}
          onCommit={props.onWpmChange}
        />
        words a minute
      </label>
      <button type="button" className="button" disabled={totalWords === 0} onClick={handleCopy}>
        {copied ? "Copied" : "Copy script"}
      </button>
    </header>
  );
}
