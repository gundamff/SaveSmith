export type NoticeLevel = 'info' | 'warn' | 'danger'

export interface LocaleNotice {
  id: string
  level: NoticeLevel
  zh: string
  en: string
}

export interface GameRemoteInfo {
  verifiedSteamBuilds: number[]
  notices: LocaleNotice[]
}

export interface RemoteManifest {
  schema: 1
  latestVersion: string
  releasesUrl: string
  announcements: LocaleNotice[]
  games: Record<string, GameRemoteInfo>
}
