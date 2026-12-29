import { parseManifest } from './parseManifest'
import type { RemoteManifest } from './types'
import { REMOTE_MANIFEST_TIMEOUT_MS, REMOTE_MANIFEST_URL } from './urls'

export interface FetchManifestOptions {
  url?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
}

/**
 * Download and parse the remote manifest.
 * Never throws: network / timeout / invalid JSON all yield `null`.
 */
export async function fetchRemoteManifest(
  options: FetchManifestOptions = {}
): Promise<RemoteManifest | null> {
  const url = options.url ?? REMOTE_MANIFEST_URL
  const timeoutMs = options.timeoutMs ?? REMOTE_MANIFEST_TIMEOUT_MS
  const fetchImpl = options.fetchImpl ?? globalThis.fetch

  if (typeof fetchImpl !== 'function') return null

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      signal: controller.signal,
      // Avoid stale CDN/browser cache hiding a just-published notice.
      cache: 'no-store'
    })
    if (!response.ok) return null
    const json: unknown = await response.json()
    return parseManifest(json)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
