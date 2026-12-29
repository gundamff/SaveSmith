mod fs_ops;
mod logging;
mod remote_manifest;
mod steam_cloud;
mod steam_libraries;

use std::fs;
use std::path::Path;

use fs_ops::{BackupInfo, DirEntryInfo};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

const ALLOWED_URL_PREFIXES: &[&str] = &[
    "https://store.steampowered.com/",
    "https://github.com/",
    "https://afdian.com/",
    "https://ko-fi.com/",
    "https://buymeacoffee.com/",
    "https://paypal.me/",
    "https://www.paypal.com/",
    "https://dragonswordawakening.th.gl/",
];

fn assert_url_allowed(url: &str) -> Result<(), String> {
    if ALLOWED_URL_PREFIXES.iter().any(|prefix| url.starts_with(prefix)) {
        Ok(())
    } else {
        Err("URL_NOT_ALLOWED".into())
    }
}

fn list_names_in_dir(dir: &Path) -> Result<Vec<String>, String> {
    let mut names = Vec::new();
    for entry in fs::read_dir(dir).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        names.push(entry.file_name().to_string_lossy().into_owned());
    }
    names.sort();
    Ok(names)
}

#[tauri::command]
fn pick_folder(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let picked = app.dialog().file().blocking_pick_folder();
    Ok(picked.map(|path| path.to_string()))
}

#[tauri::command]
fn list_dir_names(dir: String) -> Result<Vec<String>, String> {
    list_names_in_dir(Path::new(&dir))
}

#[tauri::command]
fn list_relative_file_paths(dir: String, max_depth: u32) -> Result<Vec<String>, String> {
    fs_ops::list_relative_file_paths(Path::new(&dir), max_depth)
}

#[tauri::command]
fn read_file_bytes(dir: String, relative_path: String) -> Result<Vec<u8>, String> {
    let path = fs_ops::safe_join(Path::new(&dir), &relative_path)?;
    fs::read(path).map_err(|e| e.to_string())
}

#[tauri::command]
fn write_atomic(dir: String, relative_path: String, bytes: Vec<u8>) -> Result<String, String> {
    fs_ops::write_atomic(Path::new(&dir), &relative_path, &bytes)
}

#[tauri::command]
fn write_steam_cloud_cache(
    app_id: u32,
    account_id: Option<String>,
    file_name: String,
    bytes: Vec<u8>,
) -> Result<steam_cloud::CloudCacheResult, String> {
    steam_cloud::write_steam_cloud_cache(app_id, account_id.as_deref(), &file_name, &bytes)
}

#[tauri::command]
fn list_backups(dir: String, relative_path: String) -> Result<Vec<BackupInfo>, String> {
    fs_ops::list_backups(Path::new(&dir), &relative_path)
}

#[tauri::command]
fn restore_backup(dir: String, relative_path: String, name: String) -> Result<(), String> {
    fs_ops::restore_backup(Path::new(&dir), &relative_path, &name)
}

#[tauri::command]
fn delete_backup(dir: String, name: String) -> Result<(), String> {
    fs_ops::delete_backup(Path::new(&dir), &name)
}

#[tauri::command]
fn list_dir_entries(dir: String) -> Result<Vec<DirEntryInfo>, String> {
    fs_ops::list_dir_entries(Path::new(&dir))
}

#[tauri::command]
fn list_steam_libraries() -> steam_libraries::SteamLibraryIndex {
    steam_libraries::read_steam_library_index()
}

#[tauri::command]
fn app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[tauri::command]
fn log_dir() -> Result<String, String> {
    Ok(logging::default_logs_dir().to_string_lossy().into_owned())
}

#[tauri::command]
async fn log_append(level: String, message: String) -> Result<(), String> {
    logging::append_entry(&level, &message)
}

#[tauri::command]
async fn debug_log_append(level: String, message: String) -> Result<(), String> {
    logging::append_debug_entry(&level, &message)
}

#[tauri::command]
fn debug_logging_enabled() -> bool {
    logging::debug_logging_enabled()
}

#[tauri::command]
async fn log_tail(lines: u32) -> Result<Vec<String>, String> {
    logging::tail(lines as usize)
}

#[tauri::command]
async fn fetch_remote_manifest(url: String, timeout_ms: u64) -> Result<String, String> {
    remote_manifest::fetch(&url, timeout_ms).await
}

#[tauri::command]
fn open_external(app: tauri::AppHandle, url: String) -> Result<(), String> {
    assert_url_allowed(&url)?;
    app.opener()
        .open_url(&url, None::<&str>)
        .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            pick_folder,
            list_dir_names,
            list_relative_file_paths,
            read_file_bytes,
            write_atomic,
            write_steam_cloud_cache,
            list_backups,
            restore_backup,
            delete_backup,
            list_dir_entries,
            list_steam_libraries,
            app_version,
            log_dir,
            log_append,
            debug_log_append,
            debug_logging_enabled,
            log_tail,
            fetch_remote_manifest,
            open_external
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::tempdir;

    #[test]
    fn open_external_allows_documented_prefixes() {
        for url in [
            "https://store.steampowered.com/app/2770330",
            "https://github.com/org/repo",
            "https://afdian.com/a/x",
            "https://ko-fi.com/x",
            "https://buymeacoffee.com/x",
            "https://paypal.me/gundamff",
            "https://www.paypal.com/donate",
            "https://dragonswordawakening.th.gl/",
            "https://dragonswordawakening.th.gl/db/characters",
        ] {
            assert_eq!(assert_url_allowed(url), Ok(()), "{url}");
        }
    }

    #[test]
    fn open_external_rejects_other_urls() {
        for url in [
            "https://evil.example/",
            "http://github.com/",
            "https://github.com.evil/",
            "https://github.com",
            "javascript:alert(1)",
        ] {
            assert_eq!(
                assert_url_allowed(url),
                Err("URL_NOT_ALLOWED".into()),
                "{url}"
            );
        }
    }

    #[test]
    fn list_dir_names_returns_sorted_entry_names() {
        let dir = tempdir().unwrap();
        fs::write(dir.path().join("savedata0.cf"), b"x").unwrap();
        fs::write(dir.path().join("collection.cf"), b"y").unwrap();
        fs::create_dir(dir.path().join("backup")).unwrap();

        let names = list_names_in_dir(dir.path()).unwrap();
        assert_eq!(
            names,
            vec![
                "backup".to_string(),
                "collection.cf".to_string(),
                "savedata0.cf".to_string()
            ]
        );
    }

    #[test]
    fn read_file_bytes_uses_safe_join() {
        let dir = tempdir().unwrap();
        fs::write(dir.path().join("savedata0.cf"), b"SLOT").unwrap();
        let bytes = read_file_bytes(
            dir.path().to_string_lossy().into_owned(),
            "savedata0.cf".into(),
        )
        .unwrap();
        assert_eq!(bytes, b"SLOT");
        assert!(read_file_bytes(
            dir.path().to_string_lossy().into_owned(),
            "..\\Windows\\x".into()
        )
        .is_err());
    }
}
