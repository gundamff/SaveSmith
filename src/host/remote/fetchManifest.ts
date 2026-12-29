import { remoteDebug, sourceLabel } from './debugLog'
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

function elapsedMs(startedAt: number): number {
  return Math.max(0, Date.now() - startedAt)
}

async function fetchOneManifest(
  url: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  outerSignal?: AbortSignal
): Promise<RemoteManifest | null> {
  const label = sourceLabel(url)
  const startedAt = Date.now()
  const controller = new AbortController()
  let abortKind: 'timeout' | 'cancelled' | null = null
  const onOuterAbort = (): void => {
    abortKind = 'cancelled'
    controller.abort()
  }
  if (outerSignal) {
    if (outerSignal.aborted) {
      remoteDebug(`source=${label} result=fail reason=cancelled ms=${elapsedMs(startedAt)}`)
      return null
    }
    outerSignal.addEventListener('abort', onOuterAbort, { once: true })
  }
  const timer = setTimeout(() => {
    abortKind = 'timeout'
    controller.abort()
  }, timeoutMs)

  let logged = false
  const logFail = (reason: string, detail?: string): void => {
    if (logged) return
    logged = true
    const extra = detail ? ` detail=${detail}` : ''
    remoteDebug(
      `source=${label} result=fail reason=${reason}${extra} ms=${elapsedMs(startedAt)}`
    )
  }
  const logOk = (): void => {
    if (logged) return
    logged = true
    remoteDebug(`source=${label} result=ok ms=${elapsedMs(startedAt)}`)
  }

  try {
    const load = async (): Promise<RemoteManifest | null> => {
      const response = await fetchImpl(url, {
        method: 'GET',
        signal: controller.signal,
        // Avoid stale CDN/browser cache hiding a just-published notice.
        cache: 'no-store',
        redirect: 'follow'
      })
      if (controller.signal.aborted) {
        logFail(abortKind ?? 'aborted')
        return null
      }
      if (!response.ok) {
        logFail(`http_${response.status}`)
        return null
      }
      let json: unknown
      try {
        json = await response.json()
      } catch (error) {
        if (controller.signal.aborted) {
          logFail(abortKind ?? 'aborted')
          return null
        }
        const detail = error instanceof Error ? error.message : String(error)
        logFail('json_error', detail)
        return null
      }
      try {
        const parsed = parseManifest(json)
        if (controller.signal.aborted) {
          logFail(abortKind ?? 'aborted')
          return null
        }
        logOk()
        return parsed
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error)
        logFail('parse_invalid', detail)
        return null
      }
    }
    // Native invokes cannot be cancelled, so settle on abort regardless.
    const aborted = new Promise<null>((resolve) => {
      controller.signal.addEventListener(
        'abort',
        () => {
          logFail(abortKind ?? 'aborted')
          resolve(null)
        },
        { once: true }
      )
    })
    return await Promise.race([load(), aborted])
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    logFail(abortKind ?? 'error', detail)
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
    const only = urls[0]!
    const result = await fetchOneManifest(only, fetchImpl, timeoutMs)
    if (result) {
      remoteDebug(`race winner source=${sourceLabel(only)}`)
    } else {
      remoteDebug('race winner=none')
    }
    return result
  }

  return await new Promise<RemoteManifest | null>((resolve) => {
    const shared = new AbortController()
    let remaining = urls.length
    let settled = false

    const finishNull = (): void => {
      remaining -= 1
      if (!settled && remaining === 0) {
        settled = true
        remoteDebug('race winner=none')
        resolve(null)
      }
    }

    for (const url of urls) {
      void fetchOneManifest(url, fetchImpl, timeoutMs, shared.signal).then((result) => {
        if (settled) return
        if (result) {
          settled = true
          remoteDebug(`race winner source=${sourceLabel(url)}`)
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

  remoteDebug(
    `fetch start sources=${urls.map(sourceLabel).join(',')} timeoutMs=${timeoutMs}`
  )

  if (typeof fetchImpl !== 'function') {
    remoteDebug('fetch skip reason=no_fetch_impl')
    return null
  }
  const result = await raceFirstValid(urls, fetchImpl, timeoutMs)
  if (result) {
    remoteDebug(
      `fetch done ok=true announcements=${result.announcements.length} latestVersion=${result.latestVersion}`
    )
  } else {
    remoteDebug('fetch done ok=false')
  }
  return result
}
