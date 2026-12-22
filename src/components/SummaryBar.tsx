import { useState, type ReactNode } from "react";
import { formatTime } from "../script/timing";
import type { SaveState, ViewMode } from "../script/useScriptFile";
import { NumberField } from "./NumberField";
import { SegmentedControl } from "./SegmentedControl";
import { TitleField } from "./TitleField";

type SummaryBarProps = {
  /** The open script's name, or null when no script is open. */
  scriptName: string | null;
  saveState: SaveState;
  sidebarOpen: boolean;
  mode: ViewMode;
  margins: boolean;
  wpm: number;
  totalWords: number;
  totalSeconds: number;
  scriptText: string;
  /** Extra toolbar buttons, shown before the totals. */
  children?: ReactNode;
  onRename: (name: string) => void;
  onToggleSidebar: () => void;
  onModeChange: (mode: ViewMode) => void;
  onToggleMargins: () => void;
  onWpmChange: (wpm: number) => void;
};

const SAVE_LABELS: Record<SaveState, string> = {
  saved: "Saved",
  edited: "Edited",
  error: "Could not save",
};

/** The toolbar across the top: script title, view switches, total length, pace and copy. */
export function SummaryBar(props: SummaryBarProps) {
  const { scriptName, saveState, totalWords, totalSeconds } = props;
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(props.scriptText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <header className="summary-bar">
      <button
        type="button"
        className="button"
        aria-pressed={props.sidebarOpen}
        aria-label={props.sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        title={props.sidebarOpen ? "Hide sidebar" : "Show sidebar"}
        onClick={props.onToggleSidebar}
      >
        ◧
      </button>
      {scriptName === null ? (
        <span className="summary-spacer" />
      ) : (
        <>
          <TitleField name={scriptName} onRename={props.onRename} />
          <span className={saveState === "error" ? "save-state save-error" : "save-state"}>
            {SAVE_LABELS[saveState]}
          </span>
        </>
      )}
      <SegmentedControl
        label="View"
        value={props.mode}
        options={[
          { value: "sections", label: "Sections" },
          { value: "plain", label: "Plain" },
        ]}
        onChange={props.onModeChange}
      />
      <button
        type="button"
        className="button"
        aria-pressed={props.margins}
        title="Center the text with margins on each side"
        onClick={props.onToggleMargins}
      >
        Margins
      </button>
      {props.children}
      <span className="summary-total" title="Total reading time">
        <strong>{formatTime(totalSeconds)}</strong>
        {totalWords.toLocaleString()} {totalWords === 1 ? "word" : "words"}
      </span>
      <label className="summary-pace">
        <NumberField
          label="Words per minute"
          value={props.wpm}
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
