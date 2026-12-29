import { parseManifest } from './parseManifest'
import { defaultManifestFetch } from './transport'
import type { RemoteManifest } from './types'
import { REMOTE_MANIFEST_TIMEOUT_MS, REMOTE_MANIFEST_URLS } from './urls'

export interface FetchManifestOptions {
  /** When set, fetch only this URL (tests / single-source override). */
  url?: string
  /** Override the default multi-source list (ignored when `url` is set). */
  urls?: readonly string[]
  timeoutMs?: number
  fetchImpl?: typeof fetch
}

async function fetchOneManifest(
  url: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  outerSignal?: AbortSignal
): Promise<RemoteManifest | null> {
  const controller = new AbortController()
  const onOuterAbort = (): void => controller.abort()
  if (outerSignal) {
    if (outerSignal.aborted) return null
    outerSignal.addEventListener('abort', onOuterAbort, { once: true })
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const load = async (): Promise<RemoteManifest | null> => {
      const response = await fetchImpl(url, {
        method: 'GET',
        signal: controller.signal,
        // Avoid stale CDN/browser cache hiding a just-published notice.
        cache: 'no-store',
        redirect: 'follow'
      })
      if (!response.ok) return null
      const json: unknown = await response.json()
      return parseManifest(json)
    }
    // Native invokes cannot be cancelled, so settle on abort regardless.
    const aborted = new Promise<null>((resolve) => {
      controller.signal.addEventListener('abort', () => resolve(null), { once: true })
    })
    return await Promise.race([load(), aborted])
  } catch {
    return null
  } finally {
    clearTimeout(timer)
    if (outerSignal) outerSignal.removeEventListener('abort', onOuterAbort)
  }
}

/**
 * Race sources and resolve with the first valid parsed manifest.
 * Never throws: every failure path yields `null`.
 */
async function raceFirstValid(
  urls: readonly string[],
  fetchImpl: typeof fetch,
  timeoutMs: number
): Promise<RemoteManifest | null> {
  if (urls.length === 0) return null
  if (urls.length === 1) {
    return fetchOneManifest(urls[0]!, fetchImpl, timeoutMs)
  }

  return await new Promise<RemoteManifest | null>((resolve) => {
    const shared = new AbortController()
    let remaining = urls.length
    let settled = false

    const finishNull = (): void => {
      remaining -= 1
      if (!settled && remaining === 0) {
        settled = true
        resolve(null)
      }
    }

    for (const url of urls) {
      void fetchOneManifest(url, fetchImpl, timeoutMs, shared.signal).then((result) => {
        if (settled) return
        if (result) {
          settled = true
          shared.abort()
          resolve(result)
          return
        }
        finishNull()
      })
    }
  })
}

/**
 * Download and parse the remote manifest from one or more public mirrors.
 * Sources are requested concurrently; the first valid body wins.
 * Never throws: network / timeout / invalid JSON all yield `null`.
 */
export async function fetchRemoteManifest(
  options: FetchManifestOptions = {}
): Promise<RemoteManifest | null> {
  const urls = options.url
    ? [options.url]
    : [...(options.urls ?? REMOTE_MANIFEST_URLS)]
  const timeoutMs = options.timeoutMs ?? REMOTE_MANIFEST_TIMEOUT_MS
  const fetchImpl = options.fetchImpl ?? defaultManifestFetch(timeoutMs)

  if (typeof fetchImpl !== 'function') return null
  return raceFirstValid(urls, fetchImpl, timeoutMs)
}
