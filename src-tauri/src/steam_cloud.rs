use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CloudCacheResult {
    pub written: bool,
    pub detail: String,
}

pub fn write_steam_cloud_cache(
    app_id: u32,
    account_id: Option<&str>,
    file_name: &str,
    bytes: &[u8],
) -> Result<CloudCacheResult, String> {
    let unix_time = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_secs();
    for root in steam_userdata_roots() {
        match write_cloud_cache_in(&root, app_id, account_id, file_name, bytes, unix_time)? {
            Some(result) => return Ok(result),
            None => continue,
        }
    }
    Ok(CloudCacheResult {
        written: false,
        detail: "not-found".into(),
    })
}

/// `Some` when this userdata root has the account (or a single matching cache).
/// `None` when this root does not contain the account and the caller should try the next root.
pub fn write_cloud_cache_in(
    userdata: &Path,
    app_id: u32,
    account_id: Option<&str>,
    file_name: &str,
    bytes: &[u8],
    unix_time: u64,
) -> Result<Option<CloudCacheResult>, String> {
    if app_id == 0 {
        return Err("invalid steam app id".into());
    }
    if !allowed_save_name(file_name) {
        return Err("cloud file name is not a save slot".into());
    }
    if let Some(account) = account_id {
        if !valid_account(account) {
            return Err("invalid steam account id".into());
        }
        if !userdata.join(account).is_dir() {
            return Ok(None);
        }
        return write_one(userdata, app_id, account, file_name, bytes, unix_time).map(Some);
    }

    let mut hits = Vec::new();
    let rd = match fs::read_dir(userdata) {
        Ok(rd) => rd,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(e) => return Err(e.to_string()),
    };
    for entry in rd {
        let entry = entry.map_err(|e| e.to_string())?;
        let name = entry.file_name().to_string_lossy().into_owned();
        if !valid_account(&name) {
            continue;
        }
        let target = cache_file(userdata, &name, app_id, file_name);
        if target.is_file() {
            hits.push(name);
        }
    }
    match hits.len() {
        0 => Ok(None),
        1 => write_one(userdata, app_id, &hits[0], file_name, bytes, unix_time).map(Some),
        _ => Ok(Some(CloudCacheResult {
            written: false,
            detail: "ambiguous".into(),
        })),
    }
}

fn write_one(
    userdata: &Path,
    app_id: u32,
    account: &str,
    file_name: &str,
    bytes: &[u8],
    unix_time: u64,
) -> Result<CloudCacheResult, String> {
    let target = cache_file(userdata, account, app_id, file_name);
    let vdf_path = userdata
        .join(account)
        .join(app_id.to_string())
        .join("remotecache.vdf");
    if !target.is_file() || !vdf_path.is_file() {
        return Ok(CloudCacheResult {
            written: false,
            detail: "not-found".into(),
        });
    }
    ensure_under(userdata, &target)?;
    ensure_under(userdata, &vdf_path)?;

    let previous = fs::read(&target).map_err(|e| e.to_string())?;
    let tmp = target.with_extension("savesmith-tmp");
    fs::write(&tmp, bytes).map_err(|e| e.to_string())?;
    if let Err(e) = fs::rename(&tmp, &target) {
        let _ = fs::remove_file(&tmp);
        return Err(e.to_string());
    }

    let sha = sha1_hex(bytes);
    let vdf_prev = fs::read(&vdf_path).map_err(|e| e.to_string())?;
    let vdf_text = String::from_utf8_lossy(&vdf_prev).into_owned();
    let patched = match patch_remote_cache(&vdf_text, file_name, bytes.len() as u64, &sha, unix_time)
    {
        Ok(text) => text,
        Err(e) => {
            let _ = fs::write(&target, &previous);
            return Err(e);
        }
    };
    if let Err(e) = fs::write(&vdf_path, patched.as_bytes()) {
        let _ = fs::write(&target, &previous);
        return Err(e.to_string());
    }
    Ok(CloudCacheResult {
        written: true,
        detail: target.to_string_lossy().into_owned(),
    })
}

fn cache_file(userdata: &Path, account: &str, app_id: u32, file_name: &str) -> PathBuf {
    userdata
        .join(account)
        .join(app_id.to_string())
        .join("remote")
        .join(file_name)
}

fn ensure_under(root: &Path, target: &Path) -> Result<(), String> {
    let root = root.canonicalize().map_err(|e| e.to_string())?;
    let parent = target
        .parent()
        .ok_or_else(|| "cloud path has no parent".to_string())?;
    let parent = parent.canonicalize().map_err(|e| e.to_string())?;
    if parent.starts_with(&root) {
        Ok(())
    } else {
        Err("cloud path escapes userdata".into())
    }
}

fn allowed_save_name(name: &str) -> bool {
    matches!(name, "SaveData_0" | "SaveData_1" | "SaveData_2" | "SaveData_3")
}

fn valid_account(id: &str) -> bool {
    !id.is_empty() && id.len() <= 12 && id.bytes().all(|b| b.is_ascii_digit())
}

pub fn patch_remote_cache(
    vdf: &str,
    file_name: &str,
    size: u64,
    sha: &str,
    unix_time: u64,
) -> Result<String, String> {
    let newline = if vdf.contains("\r\n") { "\r\n" } else { "\n" };
    let mut lines: Vec<String> = vdf.split(newline).map(|s| s.to_string()).collect();
    let quoted = format!("\"{file_name}\"");
    let mut found = false;
    let mut i = 0;
    while i < lines.len() {
        if lines[i].trim() != quoted {
            i += 1;
            continue;
        }
        let mut j = i + 1;
        while j < lines.len() && lines[j].trim().is_empty() {
            j += 1;
        }
        if j >= lines.len() || lines[j].trim() != "{" {
            return Err(format!("cloud cache block for {file_name} has no body"));
        }
        j += 1;
        let mut saw_size = false;
        let mut saw_local = false;
        let mut saw_time = false;
        let mut saw_sha = false;
        while j < lines.len() && lines[j].trim() != "}" {
            if let Some(line) = replace_quoted_value(&lines[j], "size", &size.to_string()) {
                lines[j] = line;
                saw_size = true;
            } else if let Some(line) = replace_quoted_value(&lines[j], "localtime", &unix_time.to_string())
            {
                lines[j] = line;
                saw_local = true;
            } else if let Some(line) = replace_quoted_value(&lines[j], "time", &unix_time.to_string())
            {
                lines[j] = line;
                saw_time = true;
            } else if let Some(line) = replace_quoted_value(&lines[j], "sha", sha) {
                lines[j] = line;
                saw_sha = true;
            }
            j += 1;
        }
        if !(saw_size && saw_local && saw_time && saw_sha) {
            return Err(format!("cloud cache block for {file_name} is missing fields"));
        }
        found = true;
        break;
    }
    if !found {
        return Err(format!("cloud cache has no {file_name}"));
    }
    Ok(lines.join(newline))
}

fn replace_quoted_value(line: &str, key: &str, value: &str) -> Option<String> {
    let trimmed = line.trim();
    let needle = format!("\"{key}\"");
    if !trimmed.starts_with(&needle) {
        return None;
    }
    let after_key = &trimmed[needle.len()..];
    if after_key.starts_with(|c: char| c.is_ascii_alphanumeric() || c == '_') {
        return None;
    }
    let quote = line.find(&needle)? + needle.len();
    let start = line[quote..].find('"')? + quote + 1;
    let end = line[start..].find('"')? + start;
    Some(format!("{}{value}{}", &line[..start], &line[end..]))
}

fn steam_userdata_roots() -> Vec<PathBuf> {
    let mut out = Vec::new();
    if let Some(dir) = steam_install_from_registry() {
        let userdata = dir.join("userdata");
        if userdata.is_dir() {
            out.push(userdata);
        }
    }
    for candidate in [
        r"C:\Program Files (x86)\Steam\userdata",
        r"C:\Program Files\Steam\userdata",
        r"D:\Program Files\Steam\userdata",
        r"D:\program files\steam\userdata",
        r"E:\Steam\userdata",
        r"F:\Steam\userdata",
    ] {
        let path = PathBuf::from(candidate);
        if path.is_dir() && !out.iter().any(|existing| existing == &path) {
            out.push(path);
        }
    }
    out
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

fn sha1_hex(message: &[u8]) -> String {
    let mut h0: u32 = 0x6745_2301;
    let mut h1: u32 = 0xEFCD_AB89;
    let mut h2: u32 = 0x98BA_DCFE;
    let mut h3: u32 = 0x1032_5476;
    let mut h4: u32 = 0xC3D2_E1F0;
    let bit_len = (message.len() as u64).saturating_mul(8);
    let mut data = message.to_vec();
    data.push(0x80);
    while data.len() % 64 != 56 {
        data.push(0);
    }
    data.extend_from_slice(&bit_len.to_be_bytes());
    for chunk in data.chunks(64) {
        let mut w = [0u32; 80];
        for i in 0..16 {
            w[i] = u32::from_be_bytes(chunk[i * 4..i * 4 + 4].try_into().unwrap());
        }
        for i in 16..80 {
            w[i] = (w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]).rotate_left(1);
        }
        let (mut a, mut b, mut c, mut d, mut e) = (h0, h1, h2, h3, h4);
        for i in 0..80 {
            let (f, k) = match i {
                0..=19 => ((b & c) | ((!b) & d), 0x5A82_7999),
                20..=39 => (b ^ c ^ d, 0x6ED9_EBA1),
                40..=59 => ((b & c) | (b & d) | (c & d), 0x8F1B_BCDC),
                _ => (b ^ c ^ d, 0xCA62_C1D6),
            };
            let temp = a
                .rotate_left(5)
                .wrapping_add(f)
                .wrapping_add(e)
                .wrapping_add(k)
                .wrapping_add(w[i]);
            e = d;
            d = c;
            c = b.rotate_left(30);
            b = a;
            a = temp;
        }
        h0 = h0.wrapping_add(a);
        h1 = h1.wrapping_add(b);
        h2 = h2.wrapping_add(c);
        h3 = h3.wrapping_add(d);
        h4 = h4.wrapping_add(e);
    }
    format!("{h0:08x}{h1:08x}{h2:08x}{h3:08x}{h4:08x}")
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    #[test]
    fn sha1_matches_known_vectors() {
        assert_eq!(sha1_hex(b""), "da39a3ee5e6b4b0d3255bfef95601890afd80709");
        assert_eq!(sha1_hex(b"abc"), "a9993e364706816aba3e25717850c26c9cd0d89d");
    }

    #[test]
    fn patch_updates_only_the_named_slot() {
        let vdf = "\
\"2445690\"\r\n\
{\r\n\
\t\"SaveData_0\"\r\n\
\t{\r\n\
\t\t\"root\"\t\t\"0\"\r\n\
\t\t\"size\"\t\t\"10\"\r\n\
\t\t\"localtime\"\t\t\"100\"\r\n\
\t\t\"time\"\t\t\"100\"\r\n\
\t\t\"remotetime\"\t\t\"90\"\r\n\
\t\t\"sha\"\t\t\"old\"\r\n\
\t\t\"syncstate\"\t\t\"1\"\r\n\
\t}\r\n\
\t\"SaveData_1\"\r\n\
\t{\r\n\
\t\t\"size\"\t\t\"4\"\r\n\
\t\t\"localtime\"\t\t\"50\"\r\n\
\t\t\"time\"\t\t\"50\"\r\n\
\t\t\"sha\"\t\t\"keep\"\r\n\
\t}\r\n\
}\r\n";
        let out = patch_remote_cache(vdf, "SaveData_0", 3, "abc", 200).unwrap();
        assert!(out.contains("\"size\"\t\t\"3\""));
        assert!(out.contains("\"localtime\"\t\t\"200\""));
        assert!(out.contains("\"time\"\t\t\"200\""));
        assert!(out.contains("\"sha\"\t\t\"abc\""));
        assert!(out.contains("\"remotetime\"\t\t\"90\""));
        assert!(out.contains("\"syncstate\"\t\t\"1\""));
        assert!(out.contains("\"size\"\t\t\"4\""));
        assert!(out.contains("\"sha\"\t\t\"keep\""));
        assert!(out.contains("\r\n"));
    }

    #[test]
    fn write_replaces_existing_cache_and_refuses_to_create_one() {
        let dir = tempfile::tempdir().unwrap();
        let userdata = dir.path();
        let remote = userdata.join("136330193").join("2445690").join("remote");
        fs::create_dir_all(&remote).unwrap();
        fs::write(remote.join("SaveData_0"), b"old").unwrap();
        fs::write(
            userdata.join("136330193").join("2445690").join("remotecache.vdf"),
            "\"SaveData_0\"\n{\n\t\"size\"\t\t\"3\"\n\t\"localtime\"\t\t\"1\"\n\t\"time\"\t\t\"1\"\n\t\"remotetime\"\t\t\"1\"\n\t\"sha\"\t\t\"old\"\n}\n",
        )
        .unwrap();

        let missing = write_cloud_cache_in(userdata, 2445690, Some("999"), "SaveData_0", b"new", 5)
            .unwrap();
        assert!(missing.is_none());
        assert_eq!(fs::read(remote.join("SaveData_0")).unwrap(), b"old");

        let written = write_cloud_cache_in(
            userdata,
            2445690,
            Some("136330193"),
            "SaveData_0",
            b"new",
            50,
        )
        .unwrap()
        .unwrap();
        assert!(written.written);
        assert_eq!(fs::read(remote.join("SaveData_0")).unwrap(), b"new");
        let vdf = fs::read_to_string(userdata.join("136330193").join("2445690").join("remotecache.vdf"))
            .unwrap();
        assert!(vdf.contains(&format!("\"sha\"\t\t\"{}\"", sha1_hex(b"new"))));
        assert!(vdf.contains("\"size\"\t\t\"3\""));
        assert!(vdf.contains("\"remotetime\"\t\t\"1\""));
        assert!(vdf.contains("\"localtime\"\t\t\"50\""));
    }

    #[test]
    fn rejects_a_path_that_is_not_a_slot_save() {
        let dir = tempfile::tempdir().unwrap();
        let err = write_cloud_cache_in(dir.path(), 2445690, Some("1"), "../GameSettings", b"x", 1);
        assert!(err.is_err());
    }
}
