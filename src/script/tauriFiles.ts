import { invoke } from "@tauri-apps/api/core";
import { confirm, open } from "@tauri-apps/plugin-dialog";
import type { ScriptFile, ScriptFiles } from "./scriptFiles";

const IMAGE_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

/** Scripts as markdown files on disk, through the commands in src-tauri/src/lib.rs. */
export const tauriFiles: ScriptFiles = {
  defaultFolder: null,
  pickFolder: async (purpose) => {
    const picked = await open({
      directory: true,
      multiple: false,
      title:
        purpose === "scripts"
          ? "Choose the folder for your scripts"
          : "Choose the folder for completed scripts",
    });
    return typeof picked === "string" ? picked : null;
  },
  list: (folder) => invoke<ScriptFile[]>("list_scripts", { folder }),
  read: (path) => invoke<string>("read_script", { path }),
  write: (path, contents) => invoke<void>("write_script", { path, contents }),
  create: (folder, name, contents) => invoke<string>("create_script", { folder, name, contents }),
  rename: (path, newName) => invoke<string>("rename_script", { path, newName }),
  move: (path, destinationFolder, thumbnails) =>
    invoke<string>("move_script", { path, destination: destinationFolder, thumbnails }),
  confirm: (message) => confirm(message, { title: "Scribbles", kind: "warning" }),
  addThumbnails: async (folder) => {
    const picked = await open({
      multiple: true,
      title: "Choose thumbnail images",
      filters: [{ name: "Images", extensions: Object.keys(IMAGE_TYPES) }],
    });
    const sources = picked === null ? [] : [picked].flat();
    const stored: string[] = [];
    for (const source of sources) {
      stored.push(await invoke<string>("add_thumbnail", { folder, source }));
    }
    return stored;
  },
  imageUrl: async (folder, storedPath) => {
    const bytes = await invoke<ArrayBuffer>("read_image", { folder, relative: storedPath });
    const extension = storedPath.split(".").pop()?.toLowerCase() ?? "";
    return URL.createObjectURL(new Blob([bytes], { type: IMAGE_TYPES[extension] ?? "image/png" }));
  },
};
