import type { ScriptFile } from "../script/scriptFiles";
import { isBoolean, useStoredState } from "../script/useStoredState";

type ScriptListProps = {
  scripts: ScriptFile[];
  currentPath: string | null;
  pinnedPaths: string[];
  onOpen: (path: string) => void;
  onNew: () => void;
  onTogglePin: (path: string) => void;
};

function PinIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path d="M5.5 1.5h5l-.8 4 2.3 3h-8l2.3-3z" fill="currentColor" />
      <path d="M8 8.5v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The scripts in the folder, pinned ones first. Collapsed, it shows only the
 * open script and the pinned ones.
 */
export function ScriptList(props: ScriptListProps) {
  const { scripts, currentPath, pinnedPaths } = props;
  const [collapsed, setCollapsed] = useStoredState(
    "video-script-editor.scriptsCollapsed",
    false,
    isBoolean,
  );

  const isPinned = (script: ScriptFile) => pinnedPaths.includes(script.path);
  const ordered = [...scripts.filter(isPinned), ...scripts.filter((script) => !isPinned(script))];
  const shown = collapsed
    ? ordered.filter((script) => isPinned(script) || script.path === currentPath)
    : ordered;

  return (
    <>
      <div className="binder-heading">
        <button
          type="button"
          className="binder-toggle"
          aria-expanded={!collapsed}
          title={collapsed ? "Show all scripts" : "Show only the open and pinned scripts"}
          onClick={() => setCollapsed(!collapsed)}
        >
          <span className="binder-arrow">{collapsed ? "▸" : "▾"}</span>
          <h2>Scripts</h2>
          {collapsed && shown.length < scripts.length && (
            <span className="binder-count">
              {shown.length} of {scripts.length}
            </span>
          )}
        </button>
        <button type="button" className="icon-button" aria-label="New script" onClick={props.onNew}>
          +
        </button>
      </div>
      <ul className="binder-list">
        {shown.map((script) => (
          <li
            key={script.path}
            className={script.path === currentPath ? "binder-script is-current" : "binder-script"}
          >
            <button
              type="button"
              className="binder-row"
              aria-current={script.path === currentPath ? "true" : undefined}
              onClick={() => props.onOpen(script.path)}
            >
              <span className="binder-title">{script.name}</span>
            </button>
            <button
              type="button"
              className="binder-pin"
              aria-pressed={isPinned(script)}
              aria-label={isPinned(script) ? `Unpin ${script.name}` : `Pin ${script.name}`}
              title={isPinned(script) ? "Unpin" : "Pin, to keep it in the collapsed list"}
              onClick={() => props.onTogglePin(script.path)}
            >
              <PinIcon />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
