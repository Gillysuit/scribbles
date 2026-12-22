//! The desktop shell. The window is the web editor; the commands in `scripts`
//! and `thumbnails` are the only way it touches the disk.

mod scripts;
mod thumbnails;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_dialog::init())
    .invoke_handler(tauri::generate_handler![
      scripts::list_scripts,
      scripts::read_script,
      scripts::write_script,
      scripts::create_script,
      scripts::rename_script,
      scripts::move_script,
      thumbnails::add_thumbnail,
      thumbnails::read_image
    ])
    .run(tauri::generate_context!())
    .expect("error while running Scribbles");
}
