import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { compareVersions, isNewerVersion } from '../src/host/remote/compareVersions'
import { parseManifest } from '../src/host/remote/parseManifest'
import { fetchRemoteManifest } from '../src/host/remote/fetchManifest'
import {
  REMOTE_MANIFEST_TIMEOUT_MS,
  REMOTE_MANIFEST_URL,
  REMOTE_MANIFEST_URL_GITEE,
  REMOTE_MANIFEST_URL_GITHUB,
  REMOTE_MANIFEST_URLS
} from '../src/host/remote/urls'

const VALID_BODY = {
  schema: 1,
  latestVersion: '0.19.0',
  releasesUrl: 'https://github.com/gundamff/SaveSmith/releases',
  announcements: [],
  games: {}
} as const

describe('compareVersions', () => {
  it('orders simple semver numbers', () => {
    expect(compareVersions('0.18.11', '0.18.10')).toBeGreaterThan(0)
    expect(compareVersions('0.18.9', '0.18.10')).toBeLessThan(0)
    expect(compareVersions('0.18.11', '0.18.11')).toBe(0)
    expect(compareVersions('1.0.0', '0.99.99')).toBeGreaterThan(0)
  })

  it('treats missing trailing parts as zero', () => {
    expect(compareVersions('1.2', '1.2.0')).toBe(0)
    expect(compareVersions('1.2.1', '1.2')).toBeGreaterThan(0)
  })

  it('isNewerVersion is true only when remote is strictly newer', () => {
    expect(isNewerVersion('0.18.12', '0.18.11')).toBe(true)
    expect(isNewerVersion('0.18.11', '0.18.11')).toBe(false)
    expect(isNewerVersion('0.18.10', '0.18.11')).toBe(false)
    expect(isNewerVersion('', '0.18.11')).toBe(false)
    expect(isNewerVersion('0.18.12', '')).toBe(false)
  })
})

describe('parseManifest', () => {
  const valid = {
    schema: 1,
    latestVersion: '0.18.12',
    releasesUrl: 'https://github.com/gundamff/SaveSmith/releases',
    announcements: [
      {
        id: 'note-1',
        level: 'info',
        zh: '中文公告',
        en: 'English notice'
      }
    ],
    games: {
      'phantom-blade-zero': {
        verifiedSteamBuilds: [26266538],
        notices: [
          {
            id: 'pbz-build',
            level: 'warn',
            zh: '仅验证 build 26266538',
            en: 'Only build 26266538 verified'
          }
        ]
      }
    }
  }

  it('accepts a well-formed manifest', () => {
    const parsed = parseManifest(valid)
    expect(parsed.latestVersion).toBe('0.18.12')
    expect(parsed.announcements).toHaveLength(1)
    expect(parsed.games['phantom-blade-zero']?.verifiedSteamBuilds).toEqual([26266538])
    expect(parsed.games['phantom-blade-zero']?.notices[0]?.level).toBe('warn')
  })

  it('accepts empty announcements and games', () => {
    const parsed = parseManifest({
      schema: 1,
      latestVersion: '1.0.0',
      releasesUrl: 'https://github.com/gundamff/SaveSmith/releases',
      announcements: [],
      games: {}
    })
    expect(parsed.announcements).toEqual([])
    expect(parsed.games).toEqual({})
  })

  it('accepts the shipped docs/remote/manifest.json', () => {
    const raw = readFileSync(
      path.resolve(__dirname, '../docs/remote/manifest.json'),
      'utf8'
    )
    const parsed = parseManifest(JSON.parse(raw))
    expect(parsed.schema).toBe(1)
    expect(parsed.latestVersion.length).toBeGreaterThan(0)
    expect(parsed.releasesUrl.startsWith('https://github.com/')).toBe(true)
    expect(parsed.games['phantom-blade-zero']?.verifiedSteamBuilds).toContain(26266538)
  })

  it('rejects invalid payloads', () => {
    expect(() => parseManifest(null)).toThrow()
    expect(() => parseManifest({})).toThrow()
    expect(() => parseManifest({ ...valid, schema: 2 })).toThrow()
    expect(() => parseManifest({ ...valid, latestVersion: '' })).toThrow()
    expect(() => parseManifest({ ...valid, releasesUrl: 'ftp://x' })).toThrow()
    expect(() =>
      parseManifest({
        ...valid,
        announcements: [{ id: '', level: 'info', zh: 'a', en: 'b' }]
      })
    ).toThrow()
    expect(() =>
      parseManifest({
        ...valid,
        announcements: [{ id: 'x', level: 'critical', zh: 'a', en: 'b' }]
      })
    ).toThrow()
  })
})

describe('REMOTE_MANIFEST_URLS', () => {
  it('lists GitHub and Gitee anonymous raw mirrors', () => {
    expect(REMOTE_MANIFEST_URLS).toEqual([
      REMOTE_MANIFEST_URL_GITHUB,
      REMOTE_MANIFEST_URL_GITEE
    ])
    expect(REMOTE_MANIFEST_URL).toBe(REMOTE_MANIFEST_URL_GITHUB)
    expect(REMOTE_MANIFEST_URL_GITEE).toContain('gitee.com/')
    expect(REMOTE_MANIFEST_URL_GITEE).not.toMatch(/access_token|private_token/i)
  })
})

describe('REMOTE_MANIFEST_TIMEOUT_MS', () => {
  it('is long enough for slow domestic GitHub access (~15s)', () => {
    // First successful hit was ~5.4s in CN; 4s aborted mid-flight. Keep headroom.
    expect(REMOTE_MANIFEST_TIMEOUT_MS).toBe(15_000)
  })
})

describe('fetchRemoteManifest', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('returns parsed manifest on ok json', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => VALID_BODY
      }))
    )
    const result = await fetchRemoteManifest({ url: REMOTE_MANIFEST_URL, timeoutMs: 1000 })
    expect(result?.latestVersion).toBe('0.19.0')
  })

  it('returns null on network failure without throwing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline')
      })
    )
    await expect(
      fetchRemoteManifest({ url: REMOTE_MANIFEST_URL, timeoutMs: 1000 })
    ).resolves.toBeNull()
  })

  it('returns null on non-ok response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: false,
        status: 404,
        json: async () => ({})
      }))
    )
    await expect(
      fetchRemoteManifest({ url: REMOTE_MANIFEST_URL, timeoutMs: 1000 })
    ).resolves.toBeNull()
  })

  it('returns null on invalid json body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ nope: true })
      }))
    )
    await expect(
      fetchRemoteManifest({ url: REMOTE_MANIFEST_URL, timeoutMs: 1000 })
    ).resolves.toBeNull()
  })

  it('returns null when the request times out', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init?: RequestInit) => {
        return new Promise((_resolve, reject) => {
          const signal = init?.signal
          if (!signal) return
          signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'))
          })
        })
      })
    )
    const pending = fetchRemoteManifest({ url: REMOTE_MANIFEST_URL, timeoutMs: 50 })
    await vi.advanceTimersByTimeAsync(60)
    await expect(pending).resolves.toBeNull()
  })

  it('uses the widened default timeout and still returns null on abort', async () => {
    vi.useFakeTimers()
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init?: RequestInit) => {
        return new Promise((_resolve, reject) => {
          const signal = init?.signal
          if (!signal) return
          signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'))
          })
        })
      })
    )
    const pending = fetchRemoteManifest({ url: REMOTE_MANIFEST_URL })
    // Still in-flight before the default budget.
    await vi.advanceTimersByTimeAsync(REMOTE_MANIFEST_TIMEOUT_MS - 1)
    let settled = false
    void pending.then(() => {
      settled = true
    })
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await expect(pending).resolves.toBeNull()
  })

  it('uses the first valid mirror when another source fails', async () => {
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('raw.githubusercontent.com')) {
        throw new Error('tls hang')
      }
      if (url.includes('gitee.com')) {
        return {
          ok: true,
          json: async () => ({ ...VALID_BODY, latestVersion: '0.19.1-gitee' })
        }
      }
      throw new Error(`unexpected url ${url}`)
    })
    const result = await fetchRemoteManifest({
      urls: REMOTE_MANIFEST_URLS,
      timeoutMs: 1000,
      fetchImpl: fetchImpl as unknown as typeof fetch
    })
    expect(result?.latestVersion).toBe('0.19.1-gitee')
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })

  it('returns null without throwing when every mirror fails', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error('offline')
    })
    await expect(
      fetchRemoteManifest({
        urls: REMOTE_MANIFEST_URLS,
        timeoutMs: 1000,
        fetchImpl: fetchImpl as unknown as typeof fetch
      })
    ).resolves.toBeNull()
    expect(fetchImpl).toHaveBeenCalledTimes(2)
  })

  it('prefers the faster valid mirror over a slow sibling', async () => {
    vi.useFakeTimers()
    const fetchImpl = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('raw.githubusercontent.com')) {
        return new Promise((_resolve, reject) => {
          const signal = init?.signal
          if (!signal) return
          signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'))
          })
        })
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ ...VALID_BODY, latestVersion: '0.19.2-fast' })
      })
    })
    const pending = fetchRemoteManifest({
      urls: REMOTE_MANIFEST_URLS,
      timeoutMs: 5000,
      fetchImpl: fetchImpl as unknown as typeof fetch
    })
    await vi.advanceTimersByTimeAsync(0)
    await expect(pending).resolves.toMatchObject({ latestVersion: '0.19.2-fast' })
  })
})

describe('native manifest transport', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  function stubTauri(invoke: (cmd: string, args: Record<string, unknown>) => Promise<unknown>) {
    const webviewFetch = vi.fn(async () => {
      throw new TypeError('CORS blocked')
    })
    vi.stubGlobal('fetch', webviewFetch)
    vi.stubGlobal('isTauri', true)
    vi.stubGlobal('window', { __TAURI_INTERNALS__: { invoke } })
    return webviewFetch
  }

  it('loads Gitee through the native command when GitHub fails', async () => {
    const invoke = vi.fn(async (_cmd: string, args: Record<string, unknown>) => {
      if (args.url === REMOTE_MANIFEST_URL_GITHUB) throw 'tls hang'
      return JSON.stringify({ ...VALID_BODY, latestVersion: '0.19.3' })
    })
    const webviewFetch = stubTauri(invoke)
    const result = await fetchRemoteManifest()
    expect(result?.latestVersion).toBe('0.19.3')
    expect(webviewFetch).not.toHaveBeenCalled()
    expect(invoke).toHaveBeenCalledWith(
      'fetch_remote_manifest',
      { url: REMOTE_MANIFEST_URL_GITEE, timeoutMs: REMOTE_MANIFEST_TIMEOUT_MS },
      undefined
    )
  })

  it('returns null when native requests hang past the timeout', async () => {
    vi.useFakeTimers()
    stubTauri(() => new Promise(() => {}))
    const pending = fetchRemoteManifest()
    await vi.advanceTimersByTimeAsync(REMOTE_MANIFEST_TIMEOUT_MS)
    await expect(pending).resolves.toBeNull()
  })

  it('keeps the Rust allowlist in sync with the client sources', () => {
    const rust = readFileSync(
      path.resolve(__dirname, '../src-tauri/src/remote_manifest.rs'),
      'utf8'
    )
    for (const url of REMOTE_MANIFEST_URLS) {
      expect(rust).toContain(`"${url}"`)
    }
  })
})
