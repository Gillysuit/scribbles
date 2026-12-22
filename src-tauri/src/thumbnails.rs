//! Commands for thumbnail images. They live in a "thumbnails" folder next to the
//! scripts, and a script lists them by path relative to its own folder.

use std::fs;
use std::path::Path;

use crate::scripts::describe;

const IMAGE_EXTENSIONS: [&str; 5] = ["png", "jpg", "jpeg", "webp", "gif"];
const THUMBNAILS_FOLDER: &str = "thumbnails";

fn require_image(path: &Path) -> Result<(), String> {
  let extension = path
    .extension()
    .and_then(|extension| extension.to_str())
    .map(str::to_ascii_lowercase);
  match extension {
    Some(extension) if IMAGE_EXTENSIONS.contains(&extension.as_str()) => Ok(()),
    _ => Err(format!("{} is not an image", path.display())),
  }
}

/// Whether a stored path tries to climb out of the scripts folder.
fn leaves_folder(relative: &str) -> bool {
  relative.split(['/', '\\']).any(|part| part == "..")
}

/// Copies an image into "<folder>/thumbnails" and returns its path relative to
/// the folder, with forward slashes. A taken name gets a number added.
#[tauri::command]
pub fn add_thumbnail(folder: String, source: String) -> Result<String, String> {
  let source = Path::new(&source);
  require_image(source)?;
  let stem = source.file_stem().and_then(|stem| stem.to_str()).unwrap_or("thumbnail");
  let extension = source.extension().and_then(|extension| extension.to_str()).unwrap_or("png");
  let target_folder = Path::new(&folder).join(THUMBNAILS_FOLDER);
  fs::create_dir_all(&target_folder).map_err(|error| describe(error, &target_folder))?;

  let mut name = format!("{stem}.{extension}");
  let mut number = 2;
  while target_folder.join(&name).exists() {
    name = format!("{stem} {number}.{extension}");
    number += 1;
  }
  let target = target_folder.join(&name);
  fs::copy(source, &target).map_err(|error| describe(error, source))?;
  Ok(format!("{THUMBNAILS_FOLDER}/{name}"))
}

/// Returns an image's bytes. `relative` is a path inside the folder, as stored in a script.
#[tauri::command]
pub fn read_image(folder: String, relative: String) -> Result<tauri::ipc::Response, String> {
  if leaves_folder(&relative) {
    return Err(format!("{relative} leaves the scripts folder"));
  }
  let path = Path::new(&folder).join(&relative);
  require_image(&path)?;
  let bytes = fs::read(&path).map_err(|error| describe(error, &path))?;
  Ok(tauri::ipc::Response::new(bytes))
}

/// Moves the listed thumbnails from one scripts folder to another, keeping their
/// relative paths. An image that is missing, or whose name is taken at the
/// destination, is left where it is.
pub fn move_listed(from_folder: &Path, to_folder: &Path, listed: &[String]) -> Result<(), String> {
  for relative in listed {
    let (from, to) = (from_folder.join(relative), to_folder.join(relative));
    if leaves_folder(relative) || require_image(&from).is_err() || !from.is_file() || to.exists() {
      continue;
    }
    if let Some(parent) = to.parent() {
      fs::create_dir_all(parent).map_err(|error| describe(error, parent))?;
    }
    fs::rename(&from, &to).map_err(|error| describe(error, &from))?;
  }
  Ok(())
}
