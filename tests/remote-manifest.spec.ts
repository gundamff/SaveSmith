import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { compareVersions, isNewerVersion } from '../src/host/remote/compareVersions'
import { parseManifest } from '../src/host/remote/parseManifest'
import { fetchRemoteManifest } from '../src/host/remote/fetchManifest'
import { REMOTE_MANIFEST_TIMEOUT_MS, REMOTE_MANIFEST_URL } from '../src/host/remote/urls'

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
    const body = {
      schema: 1,
      latestVersion: '0.19.0',
      releasesUrl: 'https://github.com/gundamff/SaveSmith/releases',
      announcements: [],
      games: {}
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => body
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
})
