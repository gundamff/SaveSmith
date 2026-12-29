const STORAGE_KEY = 'savesmith-remote-dismissed'

function readIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length > 0))
  } catch {
    return new Set()
  }
}

function writeIds(ids: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
  } catch {
    /* ignore quota / private mode */
  }
}

export function isNoticeDismissed(id: string): boolean {
  return readIds().has(id)
}

export function dismissNotice(id: string): void {
  const ids = readIds()
  ids.add(id)
  writeIds(ids)
}
