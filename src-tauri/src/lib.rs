//! The desktop shell. The window is the web editor; these commands are the only
//! way it touches the disk. They read and write markdown files, and copy and
//! read thumbnail images.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;

use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ScriptFile {
  /// The file name without ".md".
  name: String,
  path: String,
  modified_ms: u64,
}

fn describe(error: std::io::Error, path: &Path) -> String {
  format!("{}: {}", path.display(), error)
}

fn require_markdown(path: &Path) -> Result<(), String> {
  if path.extension().and_then(|extension| extension.to_str()) == Some("md") {
    Ok(())
  } else {
    Err(format!("{} is not a markdown file", path.display()))
  }
}

/// Builds "<folder>/<name>.md", refusing names that would leave the folder.
fn script_path(folder: &Path, name: &str) -> Result<PathBuf, String> {
  let name = name.trim();
  if name.is_empty() || name.starts_with('.') || name.contains(['/', '\\', ':']) {
    return Err(format!("\"{name}\" is not a usable file name"));
  }
  Ok(folder.join(format!("{name}.md")))
}

/// Lists the markdown files directly inside the folder, newest first.
#[tauri::command]
fn list_scripts(folder: String) -> Result<Vec<ScriptFile>, String> {
  let folder = Path::new(&folder);
  let mut scripts = Vec::new();
  for entry in fs::read_dir(folder).map_err(|error| describe(error, folder))? {
    let path = entry.map_err(|error| describe(error, folder))?.path();
    if !path.is_file() || require_markdown(&path).is_err() {
      continue;
    }
    let Some(name) = path.file_stem().and_then(|stem| stem.to_str()) else {
      continue;
    };
    let modified_ms = fs::metadata(&path)
      .and_then(|metadata| metadata.modified())
      .ok()
      .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
      .map_or(0, |duration| duration.as_millis() as u64);
    scripts.push(ScriptFile {
      name: name.to_string(),
      path: path.to_string_lossy().into_owned(),
      modified_ms,
    });
  }
  scripts.sort_by(|a, b| b.modified_ms.cmp(&a.modified_ms));
  Ok(scripts)
}

#[tauri::command]
fn read_script(path: String) -> Result<String, String> {
  let path = Path::new(&path);
  require_markdown(path)?;
  fs::read_to_string(path).map_err(|error| describe(error, path))
}

#[tauri::command]
fn write_script(path: String, contents: String) -> Result<(), String> {
  let path = Path::new(&path);
  require_markdown(path)?;
  fs::write(path, contents).map_err(|error| describe(error, path))
}

/// Creates a new script and returns its path. Fails if the file already exists.
#[tauri::command]
fn create_script(folder: String, name: String, contents: String) -> Result<String, String> {
  let path = script_path(Path::new(&folder), &name)?;
  let mut file = fs::OpenOptions::new()
    .write(true)
    .create_new(true)
    .open(&path)
    .map_err(|error| describe(error, &path))?;
  file
    .write_all(contents.as_bytes())
    .map_err(|error| describe(error, &path))?;
  Ok(path.to_string_lossy().into_owned())
}

/// Renames a script inside its folder and returns the new path. Never overwrites.
#[tauri::command]
fn rename_script(path: String, new_name: String) -> Result<String, String> {
  let from = Path::new(&path);
  require_markdown(from)?;
  let folder = from
    .parent()
    .ok_or_else(|| format!("{} has no folder", from.display()))?;
  let to = script_path(folder, &new_name)?;
  if to.exists() {
    return Err(format!("A script named \"{}\" already exists", new_name.trim()));
  }
  fs::rename(from, &to).map_err(|error| describe(error, from))?;
  Ok(to.to_string_lossy().into_owned())
}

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

/// Copies an image into "<folder>/thumbnails" and returns its path relative to
/// the folder, with forward slashes. A taken name gets a number added.
#[tauri::command]
fn add_thumbnail(folder: String, source: String) -> Result<String, String> {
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
fn read_image(folder: String, relative: String) -> Result<tauri::ipc::Response, String> {
  if relative.split(['/', '\\']).any(|part| part == "..") {
    return Err(format!("{relative} leaves the scripts folder"));
  }
  let path = Path::new(&folder).join(&relative);
  require_image(&path)?;
  let bytes = fs::read(&path).map_err(|error| describe(error, &path))?;
  Ok(tauri::ipc::Response::new(bytes))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_dialog::init())
    .invoke_handler(tauri::generate_handler![
      list_scripts,
      read_script,
      write_script,
      create_script,
      rename_script,
      add_thumbnail,
      read_image
    ])
    .run(tauri::generate_context!())
    .expect("error while running the script editor");
}
