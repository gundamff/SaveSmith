use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SteamLibraryIndex {
    pub steam_path: Option<String>,
    pub library_folders_vdf: Option<String>,
}

pub fn read_steam_library_index() -> SteamLibraryIndex {
    let steam_path = steam_install_from_registry();
    let library_folders_vdf = steam_path.as_ref().and_then(|root| read_library_folders_vdf(root));
    SteamLibraryIndex {
        steam_path: steam_path.map(|path| path.to_string_lossy().replace('/', "\\")),
        library_folders_vdf,
    }
}

fn read_library_folders_vdf(steam_root: &Path) -> Option<String> {
    for relative in ["steamapps\\libraryfolders.vdf", "config\\libraryfolders.vdf"] {
        let path = steam_root.join(relative);
        if let Ok(text) = fs::read_to_string(&path) {
            if !text.trim().is_empty() {
                return Some(text);
            }
        }
    }
    None
}

fn steam_install_from_registry() -> Option<PathBuf> {
    let output = Command::new("reg")
        .args(["query", r"HKCU\Software\Valve\Steam", "/v", "SteamPath"])
        .output()
        .ok()?;
    if !output.status.success() {
        return None;
    }
    let text = String::from_utf8_lossy(&output.stdout);
    for line in text.lines() {
        let line = line.trim();
        let marker = "REG_SZ";
        let Some(idx) = line.find(marker) else {
            continue;
        };
        let value = line[idx + marker.len()..].trim();
        if !value.is_empty() {
            return Some(PathBuf::from(value.replace('/', "\\")));
        }
    }
    None
}
