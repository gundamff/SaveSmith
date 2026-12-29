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

/**
 * Network budget for the silent manifest fetch.
 * Domestic access to raw.githubusercontent.com is often slow on first hit
 * (~5s observed); 15s leaves headroom without blocking the UI (fetch is
 * fire-and-forget in App.vue).
 */
export const REMOTE_MANIFEST_TIMEOUT_MS = 15_000
