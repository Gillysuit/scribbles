import type { ScriptFiles } from "./scriptFiles";

/**
 * A stand-in folder kept in the browser's local storage, so the editor also
 * runs in a plain browser tab with `npm run dev`. A file's path is its name.
 */

const STORAGE_KEY = "video-script-editor.files.v1";
const COMPLETED_KEY = "video-script-editor.completed.v1";

type StoredFile = { contents: string; modifiedMs: number };

function isStoredFile(value: unknown): value is StoredFile {
  return (
    typeof value === "object" &&
    value !== null &&
    "contents" in value &&
    typeof value.contents === "string" &&
    "modifiedMs" in value &&
    typeof value.modifiedMs === "number"
  );
}

function loadAll(key = STORAGE_KEY): Map<string, StoredFile> {
  const files = new Map<string, StoredFile>();
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (typeof parsed !== "object" || parsed === null) return files;
    for (const [name, file] of Object.entries(parsed)) {
      if (isStoredFile(file)) files.set(name, file);
    }
  } catch {
    // Unreadable storage counts as an empty folder.
  }
  return files;
}

function saveAll(files: Map<string, StoredFile>, key = STORAGE_KEY): void {
  localStorage.setItem(key, JSON.stringify(Object.fromEntries(files)));
}

/** Thumbnails picked in a browser tab last until the page reloads. */
const sessionImages = new Map<string, string>();

function pickImageFiles(): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.addEventListener("change", () => resolve([...(input.files ?? [])]));
    input.addEventListener("cancel", () => resolve([]));
    input.click();
  });
}

export const browserFiles: ScriptFiles = {
  defaultFolder: "Browser storage",
  pickFolder: async (purpose) => (purpose === "scripts" ? "Browser storage" : "Completed"),
  list: async () =>
    [...loadAll()]
      .map(([name, file]) => ({ name, path: name, modifiedMs: file.modifiedMs }))
      .sort((a, b) => b.modifiedMs - a.modifiedMs),
  read: async (path) => {
    const file = loadAll().get(path);
    if (file === undefined) throw new Error(`${path} does not exist`);
    return file.contents;
  },
  write: async (path, contents) => {
    const files = loadAll();
    files.set(path, { contents, modifiedMs: Date.now() });
    saveAll(files);
  },
  create: async (_folder, name, contents) => {
    const files = loadAll();
    if (files.has(name)) throw new Error(`A script named "${name}" already exists`);
    files.set(name, { contents, modifiedMs: Date.now() });
    saveAll(files);
    return name;
  },
  rename: async (path, newName) => {
    const files = loadAll();
    const file = files.get(path);
    if (file === undefined) throw new Error(`${path} does not exist`);
    if (files.has(newName)) throw new Error(`A script named "${newName}" already exists`);
    files.delete(path);
    files.set(newName, file);
    saveAll(files);
    return newName;
  },
  move: async (path) => {
    const files = loadAll();
    const completed = loadAll(COMPLETED_KEY);
    const file = files.get(path);
    if (file === undefined) throw new Error(`${path} does not exist`);
    if (completed.has(path)) throw new Error(`Completed already has a script named ${path}`);
    files.delete(path);
    completed.set(path, file);
    saveAll(files);
    saveAll(completed, COMPLETED_KEY);
    return path;
  },
  confirm: async (message) => window.confirm(message),
  addThumbnails: async () => {
    const files = await pickImageFiles();
    return files.map((file) => {
      const storedPath = `thumbnails/${Date.now()}-${file.name}`;
      sessionImages.set(storedPath, URL.createObjectURL(file));
      return storedPath;
    });
  },
  imageUrl: async (_folder, storedPath) => {
    const url = sessionImages.get(storedPath);
    if (url === undefined) throw new Error(`${storedPath} is gone: the browser only keeps images until you reload`);
    return url;
  },
};
