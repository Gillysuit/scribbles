import { useCallback } from "react";
import { scriptFiles } from "./scriptFiles";
import { nameFromPath } from "./scriptParts";
import type { Library } from "./useLibrary";
import type { ScriptDoc } from "./useScriptFile";
import { isStringOrNull, useStoredState } from "./useStoredState";

/**
 * Marking a script complete moves its file, and its thumbnails, out of the
 * scripts folder into a folder the user picks once.
 */
export function useCompletion(library: Library, flush: () => Promise<void>) {
  const [doneFolder, setDoneFolder] = useStoredState<string | null>(
    "video-script-editor.doneFolder",
    null,
    isStringOrNull,
  );

  const chooseDoneFolder = useCallback(async () => {
    const picked = await scriptFiles.pickFolder("completed");
    if (picked === null || picked === library.folder) return null;
    setDoneFolder(picked);
    return picked;
  }, [library.folder, setDoneFolder]);

  /** Returns whether the script was moved. */
  const complete = useCallback(
    async (doc: ScriptDoc) => {
      const destination = doneFolder ?? (await chooseDoneFolder());
      if (destination === null) return false;
      const question = `Move "${nameFromPath(doc.path)}" to ${nameFromPath(destination)}?`;
      if (!(await scriptFiles.confirm(question))) return false;
      await flush();
      return library.moveCurrent(destination, doc.thumbnails);
    },
    [doneFolder, chooseDoneFolder, flush, library],
  );

  return { doneFolder, chooseDoneFolder, complete };
}
