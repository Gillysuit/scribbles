import { isTauri } from "@tauri-apps/api/core";
import { browserFiles } from "./browserFiles";
import { tauriFiles } from "./tauriFiles";

export type ScriptFile = {
  /** The file name without ".md". It is also the script's title. */
  name: string;
  path: string;
  modifiedMs: number;
};

/** Everything the editor needs from wherever scripts are kept. */
export type ScriptFiles = {
  /** The folder to use before the user picks one, or null when they must pick. */
  defaultFolder: string | null;
  pickFolder: () => Promise<string | null>;
  /** The markdown files in the folder, newest first. */
  list: (folder: string) => Promise<ScriptFile[]>;
  read: (path: string) => Promise<string>;
  write: (path: string, contents: string) => Promise<void>;
  /** Creates a new file and returns its path. Fails if the name is taken. */
  create: (folder: string, name: string, contents: string) => Promise<string>;
  /** Renames a file and returns its new path. Fails if the name is taken. */
  rename: (path: string, newName: string) => Promise<string>;
  confirm: (message: string) => Promise<boolean>;
  /** Lets the user pick images, keeps a copy with the scripts, and returns the stored paths. */
  addThumbnails: (folder: string) => Promise<string[]>;
  /** A URL an <img> can show for a stored thumbnail path. */
  imageUrl: (folder: string, storedPath: string) => Promise<string>;
};

/** Real files in the desktop app; the browser's local storage in a plain browser tab. */
export const scriptFiles: ScriptFiles = isTauri() ? tauriFiles : browserFiles;

export function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}
