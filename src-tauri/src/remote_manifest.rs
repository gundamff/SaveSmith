//! Native fetch for the public remote manifest.
//!
//! Gitee's raw endpoint sends no `Access-Control-Allow-Origin`, so a WebView
//! `fetch` is blocked by CORS. Requests run here instead, anonymously and only
//! against the fixed mirror URLs.

use std::time::Duration;

use reqwest::redirect::Policy;

/// Must match `REMOTE_MANIFEST_URLS` in `src/host/remote/urls.ts`.
pub const MANIFEST_URLS: &[&str] = &[
    "https://raw.githubusercontent.com/gundamff/SaveSmith/main/docs/remote/manifest.json",
    "https://gitee.com/gundamff/SaveSmith/raw/main/docs/remote/manifest.json",
];

const REDIRECT_HOSTS: &[&str] = &[
    "raw.githubusercontent.com",
    "gitee.com",
    "raw.giteeusercontent.com",
];

const MAX_BYTES: usize = 512 * 1024;
const MAX_REDIRECTS: usize = 5;
const MAX_TIMEOUT_MS: u64 = 30_000;

fn assert_source_allowed(url: &str) -> Result<(), String> {
    if MANIFEST_URLS.contains(&url) {
        Ok(())
    } else {
        Err("URL_NOT_ALLOWED".into())
    }
}

fn redirect_allowed(url: &reqwest::Url) -> bool {
    url.scheme() == "https"
        && url
            .host_str()
            .is_some_and(|host| REDIRECT_HOSTS.contains(&host))
}

fn clamp_timeout(timeout_ms: u64) -> Duration {
    Duration::from_millis(timeout_ms.clamp(1_000, MAX_TIMEOUT_MS))
}

pub async fn fetch(url: &str, timeout_ms: u64) -> Result<String, String> {
    assert_source_allowed(url)?;

    let client = reqwest::Client::builder()
        .https_only(true)
        .timeout(clamp_timeout(timeout_ms))
        .user_agent(concat!("SaveSmith/", env!("CARGO_PKG_VERSION")))
        .redirect(Policy::custom(|attempt| {
            if attempt.previous().len() > MAX_REDIRECTS || !redirect_allowed(attempt.url()) {
                attempt.stop()
            } else {
                attempt.follow()
            }
        }))
        .build()
        .map_err(|e| e.to_string())?;

    let mut response = client
        .get(url)
        .header(reqwest::header::CACHE_CONTROL, "no-cache")
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let status = response.status();
    if !status.is_success() {
        return Err(format!("HTTP {}", status.as_u16()));
    }
    if response
        .content_length()
        .is_some_and(|len| len > MAX_BYTES as u64)
    {
        return Err("MANIFEST_TOO_LARGE".into());
    }

    let mut body = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|e| e.to_string())? {
        if body.len() + chunk.len() > MAX_BYTES {
            return Err("MANIFEST_TOO_LARGE".into());
        }
        body.extend_from_slice(&chunk);
    }
    String::from_utf8(body).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_fixed_mirrors_are_allowed() {
        for url in MANIFEST_URLS {
            assert_eq!(assert_source_allowed(url), Ok(()));
        }
        for url in [
            "https://gitee.com/other/repo/raw/main/docs/remote/manifest.json",
            "http://gitee.com/gundamff/SaveSmith/raw/main/docs/remote/manifest.json",
            "https://example.com/manifest.json",
        ] {
            assert_eq!(assert_source_allowed(url), Err("URL_NOT_ALLOWED".into()));
        }
    }

    #[test]
    fn redirects_stay_on_mirror_hosts() {
        let ok = reqwest::Url::parse("https://raw.giteeusercontent.com/a/b?signature=x").unwrap();
        let evil = reqwest::Url::parse("https://raw.giteeusercontent.com.evil.test/a").unwrap();
        let plain = reqwest::Url::parse("http://gitee.com/a").unwrap();
        assert!(redirect_allowed(&ok));
        assert!(!redirect_allowed(&evil));
        assert!(!redirect_allowed(&plain));
    }

    #[test]
    fn timeout_is_clamped() {
        assert_eq!(clamp_timeout(0), Duration::from_millis(1_000));
        assert_eq!(clamp_timeout(15_000), Duration::from_millis(15_000));
        assert_eq!(
            clamp_timeout(u64::MAX),
            Duration::from_millis(MAX_TIMEOUT_MS)
        );
    }

    #[test]
    fn disallowed_source_fails_without_network() {
        let result = tauri::async_runtime::block_on(fetch("https://example.com/", 1_000));
        assert_eq!(result, Err("URL_NOT_ALLOWED".into()));
    }
}
