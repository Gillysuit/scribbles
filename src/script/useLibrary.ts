import { useCallback, useEffect, useState } from "react";
import { serializeScript } from "./markdown";
import { errorMessage, scriptFiles, type ScriptFile } from "./scriptFiles";
import { defaultScript } from "./scriptModel";
import { isStringOrNull, useStoredState } from "./useStoredState";

export type Library = {
  folder: string | null;
  files: ScriptFile[];
  currentPath: string | null;
  error: string | null;
  chooseFolder: () => Promise<void>;
  refresh: () => Promise<void>;
  open: (path: string) => void;
  createScript: () => Promise<void>;
  /** Renames the open script's file and returns its new path, or null if it could not. */
  renameCurrent: (newName: string) => Promise<string | null>;
};

function unusedName(files: ScriptFile[]): string {
  const taken = new Set(files.map((file) => file.name.toLowerCase()));
  if (!taken.has("untitled script")) return "Untitled script";
  let number = 2;
  while (taken.has(`untitled script ${number}`)) number += 1;
  return `Untitled script ${number}`;
}

/** The scripts folder: which folder it is, the scripts in it, and which one is open. */
export function useLibrary(): Library {
  const [folder, setFolder] = useStoredState<string | null>(
    "video-script-editor.folder",
    scriptFiles.defaultFolder,
    isStringOrNull,
  );
  const [currentPath, setCurrentPath] = useStoredState<string | null>(
    "video-script-editor.current",
    null,
    isStringOrNull,
  );
  const [files, setFiles] = useState<ScriptFile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (folder === null) return;
    try {
      setFiles(await scriptFiles.list(folder));
      setError(null);
    } catch (caught) {
      setFiles([]);
      setError(errorMessage(caught));
    }
  }, [folder]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const chooseFolder = useCallback(async () => {
    const picked = await scriptFiles.pickFolder();
    if (picked === null || picked === folder) return;
    setCurrentPath(null);
    setFolder(picked);
  }, [folder, setCurrentPath, setFolder]);

  const createScript = useCallback(async () => {
    if (folder === null) return;
    try {
      const latest = await scriptFiles.list(folder);
      const contents = serializeScript(defaultScript());
      const path = await scriptFiles.create(folder, unusedName(latest), contents);
      setCurrentPath(path);
      await refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }, [folder, refresh, setCurrentPath]);

  const renameCurrent = useCallback(
    async (newName: string) => {
      if (currentPath === null) return null;
      try {
        const renamed = await scriptFiles.rename(currentPath, newName);
        setCurrentPath(renamed);
        setError(null);
        await refresh();
        return renamed;
      } catch (caught) {
        setError(errorMessage(caught));
        return null;
      }
    },
    [currentPath, refresh, setCurrentPath],
  );

  return {
    folder,
    files,
    currentPath,
    error,
    chooseFolder,
    refresh,
    open: setCurrentPath,
    createScript,
    renameCurrent,
  };
}
