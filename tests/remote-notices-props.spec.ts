import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import EditorPage from '../src/host/components/EditorPage.vue'
import LibraryPage from '../src/host/components/LibraryPage.vue'
import { locale, t } from '../src/host/i18n'
import * as debugLog from '../src/host/remote/debugLog'
import * as fetchManifestModule from '../src/host/remote/fetchManifest'
import {
  __resetRemoteManifestForTests,
  dismissAnnouncement,
  ensureRemoteManifest
} from '../src/host/remote/service'
import { resetSessionIo, setSessionIo, useSessionStore } from '../src/host/stores/session'
import * as versionModule from '../src/host/version'
import { dummyModule } from './dummyModule'

const ANNOUNCEMENT = 'global-announcement-text'
const GAME_NOTICE = 'game-compat-notice-text'

async function renderPage(page: Component, pinia = createPinia()): Promise<string> {
  const app = createSSRApp(page)
  app.use(pinia)
  return renderToString(app)
}

describe('RemoteNotices display on library and editor pages', () => {
  let debugSpy: ReturnType<typeof vi.spyOn>

  beforeEach(async () => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key)
    })
    locale.value = 'zh'
    __resetRemoteManifestForTests()
    debugSpy = vi.spyOn(debugLog, 'remoteDebug').mockImplementation(() => {})
    vi.spyOn(versionModule, 'getAppVersion').mockResolvedValue('0.18.11')
    vi.spyOn(fetchManifestModule, 'fetchRemoteManifest').mockResolvedValue({
      schema: 1,
      latestVersion: '9.9.9',
      releasesUrl: 'https://github.com/gundamff/SaveSmith/releases',
      announcements: [{ id: 'a1', level: 'info', zh: ANNOUNCEMENT, en: ANNOUNCEMENT }],
      games: {
        [dummyModule.id]: {
          verifiedSteamBuilds: [12345],
          notices: [{ id: 'g1', level: 'warn', zh: GAME_NOTICE, en: GAME_NOTICE }]
        }
      }
    })
    await ensureRemoteManifest()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    __resetRemoteManifestForTests()
    resetSessionIo()
  })

  it('shows the global announcement and update banner on the library page', async () => {
    const html = await renderPage(LibraryPage)

    expect(html).toContain(ANNOUNCEMENT)
    expect(html).toContain(t('remote.updateTitle', '9.9.9'))
    expect(html.indexOf(ANNOUNCEMENT)).toBeGreaterThan(html.indexOf('class="subtitle"'))
    expect(html.indexOf(ANNOUNCEMENT)).toBeLessThan(html.indexOf('class="grid"'))
    expect(html).not.toContain(GAME_NOTICE)
  })

  it('hides a dismissed announcement on the library page', async () => {
    dismissAnnouncement('a1')
    const html = await renderPage(LibraryPage)

    expect(html).not.toContain(ANNOUNCEMENT)
    expect(html).toContain(t('remote.updateTitle', '9.9.9'))
  })

  it('hides global banners on the editor page and keeps game compatibility notices', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    setSessionIo({
      async listDirNames() {
        return ['save.txt']
      },
      async readFileBytes() {
        return new TextEncoder().encode('1')
      },
      async writeAtomic() {
        return 'bak'
      },
      async listBackups() {
        return []
      },
      async restoreBackup() {},
      async deleteBackup() {}
    })
    await useSessionStore().openGame(dummyModule, 'D:\\saves')

    const html = await renderPage(EditorPage, pinia)

    expect(html).not.toContain(ANNOUNCEMENT)
    expect(html).not.toContain(t('remote.updateTitle', '9.9.9'))
    expect(html).toContain(GAME_NOTICE)
    expect(html).toContain(t('remote.verifiedBuilds', '12345'))
    expect(debugSpy.mock.calls.map((call) => String(call[0]))).toContain(
      `display gameId=${dummyModule.id} showAnnouncements=false showUpdate=false hasAnnouncements=true updateAvailable=true`
    )
  })

  it('logs the display conditions the component actually received', async () => {
    await renderPage(LibraryPage)
    const lines = debugSpy.mock.calls.map((call) => String(call[0]))

    expect(lines).toContain(
      'display gameId=(none) showAnnouncements=true showUpdate=true hasAnnouncements=true updateAvailable=true'
    )
  })
})
