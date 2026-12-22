import { EmptyState } from "./EmptyState";

type NoScriptProps = {
  hasFolder: boolean;
  hasScripts: boolean;
  /** Why the chosen script could not be opened, if that is what happened. */
  loadError: string | null;
  onChooseFolder: () => void;
  onNewScript: () => void;
};

/** What the main area shows when no script is open: pick a folder, or start a script. */
export function NoScript(props: NoScriptProps) {
  const { hasFolder, hasScripts, loadError } = props;

  if (!hasFolder) {
    return (
      <EmptyState
        title="Choose your scripts folder"
        detail="Each script is saved there as a markdown file. Pick a folder inside your Obsidian vault and it will sync with the rest of your notes."
        actionLabel="Choose folder…"
        onAction={props.onChooseFolder}
      />
    );
  }
  // A script exists and is on its way in: show nothing for the moment it takes to load.
  if (loadError === null && hasScripts) return null;
  return (
    <EmptyState
      title={loadError === null ? "No scripts here yet" : "Could not open that script"}
      detail={loadError ?? "Start one and it is saved in this folder as you type."}
      actionLabel="New script"
      onAction={props.onNewScript}
    />
  );
}
