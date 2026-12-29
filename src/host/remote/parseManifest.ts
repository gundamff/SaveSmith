import type { GameRemoteInfo, LocaleNotice, NoticeLevel, RemoteManifest } from './types'

const LEVELS = new Set<NoticeLevel>(['info', 'warn', 'danger'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireNonEmptyString(value: unknown, label: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`invalid ${label}`)
  }
  return value.trim()
}

function parseLevel(value: unknown): NoticeLevel {
  if (typeof value !== 'string' || !LEVELS.has(value as NoticeLevel)) {
    throw new Error('invalid notice level')
  }
  return value as NoticeLevel
}

function parseNotice(value: unknown): LocaleNotice {
  if (!isRecord(value)) throw new Error('invalid notice')
  return {
    id: requireNonEmptyString(value.id, 'notice.id'),
    level: parseLevel(value.level),
    zh: requireNonEmptyString(value.zh, 'notice.zh'),
    en: requireNonEmptyString(value.en, 'notice.en')
  }
}

function parseGame(value: unknown): GameRemoteInfo {
  if (!isRecord(value)) throw new Error('invalid game entry')
  const buildsRaw = value.verifiedSteamBuilds
  if (!Array.isArray(buildsRaw) || !buildsRaw.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    throw new Error('invalid verifiedSteamBuilds')
  }
  const noticesRaw = value.notices
  if (!Array.isArray(noticesRaw)) throw new Error('invalid game notices')
  return {
    verifiedSteamBuilds: buildsRaw.map((n) => Number(n)),
    notices: noticesRaw.map(parseNotice)
  }
}

function requireHttpsUrl(value: unknown, label: string): string {
  const url = requireNonEmptyString(value, label)
  if (!url.startsWith('https://')) throw new Error(`invalid ${label}`)
  return url
}

/** Strict parse for the remote static JSON. Throws on any structural problem. */
export function parseManifest(input: unknown): RemoteManifest {
  if (!isRecord(input)) throw new Error('manifest must be an object')
  if (input.schema !== 1) throw new Error('unsupported schema')

  const announcementsRaw = input.announcements
  if (!Array.isArray(announcementsRaw)) throw new Error('invalid announcements')

  const gamesRaw = input.games
  if (!isRecord(gamesRaw)) throw new Error('invalid games')

  const games: Record<string, GameRemoteInfo> = {}
  for (const [id, entry] of Object.entries(gamesRaw)) {
    if (!id.trim()) throw new Error('empty game id')
    games[id] = parseGame(entry)
  }

  return {
    schema: 1,
    latestVersion: requireNonEmptyString(input.latestVersion, 'latestVersion'),
    releasesUrl: requireHttpsUrl(input.releasesUrl, 'releasesUrl'),
    announcements: announcementsRaw.map(parseNotice),
    games
  }
}
