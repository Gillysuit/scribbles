import type { ScriptFile } from "../script/scriptFiles";
import { formatTime } from "../script/timing";
import { ScriptList } from "./ScriptList";

export type BinderRow = {
  title: string;
  seconds: number;
  done: boolean;
  fixCount: number;
};

type BinderProps = {
  scripts: ScriptFile[];
  currentPath: string | null;
  pinnedPaths: string[];
  /** The scripts folder's name, or null when the folder cannot be changed. */
  folderName: string | null;
  rows: BinderRow[];
  activeIndex: number | null;
  wpm: number;
  onOpen: (path: string) => void;
  onNew: () => void;
  onTogglePin: (path: string) => void;
  onChooseFolder: () => void;
  onSelect: (index: number) => void;
};

/** The sidebar: the scripts in the folder, then the open script's sections and their times. */
export function Binder(props: BinderProps) {
  const { scripts, currentPath, folderName, rows, activeIndex, wpm } = props;

  return (
    <nav className="binder" aria-label="Scripts and sections">
      <ScriptList
        scripts={scripts}
        currentPath={currentPath}
        pinnedPaths={props.pinnedPaths}
        onOpen={props.onOpen}
        onNew={props.onNew}
        onTogglePin={props.onTogglePin}
      />
      {rows.length > 0 && (
        <>
          <div className="binder-heading">
            <h2>Sections</h2>
          </div>
          <ul className="binder-list">
            {rows.map((row, index) => (
              <li key={index}>
                <button
                  type="button"
                  className="binder-row binder-section"
                  aria-current={index === activeIndex ? "true" : undefined}
                  onClick={() => props.onSelect(index)}
                >
                  <span className="binder-title">{row.title}</span>
                  {row.fixCount > 0 && (
                    <span className="binder-fixes" title={`${row.fixCount} to fix`}>{row.fixCount}</span>
                  )}
                  {row.done && <span className="binder-done" title="Done">✓</span>}
                  <span className="binder-time">{formatTime(row.seconds)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="binder-heading">
            <h2>Opening</h2>
          </div>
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
        </>
      )}
      {folderName !== null && (
        <button
          type="button"
          className="binder-folder"
          title="Change the scripts folder"
          onClick={props.onChooseFolder}
        >
          {folderName}
        </button>
      )}
    </nav>
  );
}
