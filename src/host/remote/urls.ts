import { GITHUB_REPO_URL } from '../config'

/** Public Releases page — used by the “open download” button. */
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`

/**
 * Static remote manifest on the default branch.
 * Until `docs/remote/manifest.json` is merged into `main`, this URL 404s and
 * the client silently skips (offline-first).
 *
 * Uses raw.githubusercontent.com (not the GitHub REST API) to avoid unauthenticated
 * rate limits.
 */
export const REMOTE_MANIFEST_URL =
  'https://raw.githubusercontent.com/gundamff/SaveSmith/main/docs/remote/manifest.json'

/** Short network budget so a slow link never blocks the library UI. */
export const REMOTE_MANIFEST_TIMEOUT_MS = 4000
