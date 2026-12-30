import { computed, ref } from 'vue'
import type { AppLocale } from '../i18n'
import { getAppVersion } from '../version'
import { isNewerVersion } from './compareVersions'
import { remoteDebug } from './debugLog'
import { dismissNotice, isNoticeDismissed } from './dismiss'
import { fetchRemoteManifest } from './fetchManifest'
import type { LocaleNotice, RemoteManifest } from './types'
import { GITHUB_RELEASES_URL } from './urls'

const manifest = ref<RemoteManifest | null>(null)
const currentVersion = ref('')
const loaded = ref(false)
const updateDismissed = ref(false)
/** Bumps when the user dismisses a notice so computed views refresh. */
const dismissTick = ref(0)

let loadOnce: Promise<void> | null = null

export function remoteManifest(): RemoteManifest | null {
  return manifest.value
}

export function remoteManifestLoaded(): boolean {
  return loaded.value
}

export const updateAvailable = computed(() => {
  void dismissTick.value
  if (updateDismissed.value) return false
  const remote = manifest.value
  if (!remote || !currentVersion.value) return false
  return isNewerVersion(remote.latestVersion, currentVersion.value)
})

export const activeAnnouncements = computed(() => {
  void dismissTick.value
  const list = manifest.value?.announcements ?? []
  return list.filter((n) => !isNoticeDismissed(`announcement:${n.id}`))
})

export function gameNotices(gameId: string | null | undefined): LocaleNotice[] {
  void dismissTick.value
  if (!gameId || !manifest.value) return []
  const entry = manifest.value.games[gameId]
  if (!entry) return []
  return entry.notices.filter((n) => !isNoticeDismissed(`game:${gameId}:${n.id}`))
}

export function gameVerifiedBuilds(gameId: string | null | undefined): number[] {
  if (!gameId || !manifest.value) return []
  return manifest.value.games[gameId]?.verifiedSteamBuilds ?? []
}

export function noticeText(notice: LocaleNotice, locale: AppLocale): string {
  return locale === 'en' ? notice.en : notice.zh
}

export function releasesUrl(): string {
  return manifest.value?.releasesUrl || GITHUB_RELEASES_URL
}

export function latestRemoteVersion(): string {
  return manifest.value?.latestVersion ?? ''
}

export function dismissAnnouncement(id: string): void {
  dismissNotice(`announcement:${id}`)
  dismissTick.value += 1
}

export function dismissGameNotice(gameId: string, id: string): void {
  dismissNotice(`game:${gameId}:${id}`)
  dismissTick.value += 1
}

export function dismissUpdateBanner(): void {
  updateDismissed.value = true
  dismissTick.value += 1
}

/**
 * Fire-and-forget loader. Safe to call multiple times; only one network attempt.
 * Failures leave `manifest` null — callers must treat that as “no remote tips”.
 */
function logManifestState(remote: RemoteManifest | null, version: string): void {
  if (!remote) {
    remoteDebug(
      `state written=false loaded=true appVersion=${version || '(empty)'} announcements=0 active=0`
    )
    remoteDebug(
      'library display effectiveShowAnnouncements=true effectiveShowUpdate=true hasAnnouncements=false (RemoteNotices withDefaults)'
    )
    return
  }

  const total = remote.announcements.length
  const activeIds: string[] = []
  for (const notice of remote.announcements) {
    const key = `announcement:${notice.id}`
    const dismissed = isNoticeDismissed(key)
    remoteDebug(`announcement id=${notice.id} dismissed=${dismissed}`)
    if (!dismissed) activeIds.push(notice.id)
  }

  remoteDebug(
    `state written=true loaded=true appVersion=${version || '(empty)'} announcements=${total} active=${activeIds.length} ids=${activeIds.join(',') || '(none)'}`
  )
  remoteDebug(
    `library display effectiveShowAnnouncements=true effectiveShowUpdate=true hasAnnouncements=${activeIds.length > 0} (RemoteNotices withDefaults)`
  )
}

export function ensureRemoteManifest(): Promise<void> {
  if (!loadOnce) {
    loadOnce = (async () => {
      try {
        remoteDebug('ensure start')
        const [remote, version] = await Promise.all([fetchRemoteManifest(), getAppVersion()])
        currentVersion.value = version
        if (remote) manifest.value = remote
        logManifestState(remote, version)
      } catch (error) {
        /* Remote notices are optional; never surface load failures. */
        const detail = error instanceof Error ? error.message : String(error)
        remoteDebug(`ensure failed detail=${detail}`)
      } finally {
        loaded.value = true
        remoteDebug(`ensure done loaded=${loaded.value} hasManifest=${manifest.value !== null}`)
      }
    })()
  }
  return loadOnce
}

/** Test helper — reset module state between specs. */
export function __resetRemoteManifestForTests(): void {
  manifest.value = null
  currentVersion.value = ''
  loaded.value = false
  updateDismissed.value = false
  dismissTick.value = 0
  loadOnce = null
}
