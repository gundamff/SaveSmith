import { GITHUB_REPO_URL } from '../config'

/** Public Releases page — used by the “open download” button. */
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`

/**
 * GitHub raw (canonical). May be slow or unreachable from mainland China
 * without a proxy; kept as one concurrent candidate.
 */
export const REMOTE_MANIFEST_URL_GITHUB =
  'https://raw.githubusercontent.com/gundamff/SaveSmith/main/docs/remote/manifest.json'

/**
 * Public Gitee mirror — same file on `main`, anonymous raw (no token).
 * Redirects to raw.giteeusercontent.com and sends no CORS header, so the
 * desktop app loads it through the native `fetch_remote_manifest` command.
 */
export const REMOTE_MANIFEST_URL_GITEE =
  'https://gitee.com/gundamff/SaveSmith/raw/main/docs/remote/manifest.json'

/**
 * Sources raced in parallel; first valid parsed manifest wins.
 * Do not geo-detect: always try all public mirrors.
 */
export const REMOTE_MANIFEST_URLS: readonly string[] = [
  REMOTE_MANIFEST_URL_GITHUB,
  REMOTE_MANIFEST_URL_GITEE
]

/** @deprecated Prefer REMOTE_MANIFEST_URLS; kept for single-URL call sites/tests. */
export const REMOTE_MANIFEST_URL = REMOTE_MANIFEST_URL_GITHUB

/**
 * Per-source network budget for the silent manifest fetch.
 * Domestic GitHub can stall on TLS; Gitee usually answers in <1s.
 * Fetch is fire-and-forget in App.vue and never blocks editing.
 */
export const REMOTE_MANIFEST_TIMEOUT_MS = 15_000
