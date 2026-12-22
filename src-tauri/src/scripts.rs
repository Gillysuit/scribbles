//! Commands that read, write and move script files. A script is a markdown file.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;

use serde::Serialize;

use crate::thumbnails;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScriptFile {
  /// The file name without ".md".
  name: String,
  path: String,
  modified_ms: u64,
}

pub fn describe(error: std::io::Error, path: &Path) -> String {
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
pub fn list_scripts(folder: String) -> Result<Vec<ScriptFile>, String> {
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
pub fn read_script(path: String) -> Result<String, String> {
  let path = Path::new(&path);
  require_markdown(path)?;
  fs::read_to_string(path).map_err(|error| describe(error, path))
}

#[tauri::command]
pub fn write_script(path: String, contents: String) -> Result<(), String> {
  let path = Path::new(&path);
  require_markdown(path)?;
  fs::write(path, contents).map_err(|error| describe(error, path))
}

/// Creates a new script and returns its path. Fails if the file already exists.
#[tauri::command]
pub fn create_script(folder: String, name: String, contents: String) -> Result<String, String> {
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
pub fn rename_script(path: String, new_name: String) -> Result<String, String> {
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

/// Moves a script, and the thumbnails it lists, into another folder and returns
/// the script's new path. Never overwrites a script that is already there.
#[tauri::command]
pub fn move_script(path: String, destination: String, thumbnails: Vec<String>) -> Result<String, String> {
  let from = Path::new(&path);
  require_markdown(from)?;
  let destination = Path::new(&destination);
  if !destination.is_dir() {
    return Err(format!("{} is not a folder", destination.display()));
  }
  let (Some(source_folder), Some(file_name)) = (from.parent(), from.file_name()) else {
    return Err(format!("{} has no folder", from.display()));
  };
  let to = destination.join(file_name);
  if to.exists() {
    return Err(format!(
      "{} already has a script named {}",
      destination.display(),
      file_name.to_string_lossy()
    ));
  }
  fs::rename(from, &to).map_err(|error| describe(error, from))?;
  thumbnails::move_listed(source_folder, destination, &thumbnails)?;
  Ok(to.to_string_lossy().into_owned())
}

#[cfg(test)]
mod tests {
  use super::*;

  fn scratch_folder(name: &str) -> PathBuf {
    let folder = std::env::temp_dir().join(format!("scribbles-test-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&folder);
    fs::create_dir_all(&folder).unwrap();
    folder
  }

  fn text(path: &Path) -> String {
    path.to_string_lossy().into_owned()
  }

  #[test]
  fn move_script_takes_its_thumbnails_along() {
    let root = scratch_folder("move");
    let (active, done) = (root.join("Active"), root.join("Published"));
    fs::create_dir_all(active.join("thumbnails")).unwrap();
    fs::create_dir_all(&done).unwrap();
    fs::write(active.join("Essay.md"), "words").unwrap();
    fs::write(active.join("thumbnails/a.png"), "image").unwrap();

    let listed = vec!["thumbnails/a.png".to_string(), "thumbnails/gone.png".to_string()];
    let moved = move_script(text(&active.join("Essay.md")), text(&done), listed).unwrap();

    assert_eq!(moved, text(&done.join("Essay.md")));
    assert!(!active.join("Essay.md").exists());
    assert_eq!(fs::read_to_string(done.join("Essay.md")).unwrap(), "words");
    assert!(done.join("thumbnails/a.png").exists());
    assert!(!active.join("thumbnails/a.png").exists());
    fs::remove_dir_all(root).unwrap();
  }

  #[test]
  fn move_script_never_overwrites() {
    let root = scratch_folder("clash");
    let (active, done) = (root.join("Active"), root.join("Published"));
    fs::create_dir_all(&active).unwrap();
    fs::create_dir_all(&done).unwrap();
    fs::write(active.join("Essay.md"), "new").unwrap();
    fs::write(done.join("Essay.md"), "old").unwrap();

    let result = move_script(text(&active.join("Essay.md")), text(&done), vec![]);

    assert!(result.is_err());
    assert_eq!(fs::read_to_string(done.join("Essay.md")).unwrap(), "old");
    assert!(active.join("Essay.md").exists());
    fs::remove_dir_all(root).unwrap();
  }

  #[test]
  fn script_path_refuses_names_that_leave_the_folder() {
    assert!(script_path(Path::new("/tmp"), "../escape").is_err());
    assert!(script_path(Path::new("/tmp"), "  ").is_err());
    assert_eq!(script_path(Path::new("/tmp"), " Essay ").unwrap(), Path::new("/tmp/Essay.md"));
  }
}
