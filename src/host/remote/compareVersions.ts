/** Split `1.2.3` / `1.2` into numeric parts (non-digits become 0). */
function parts(version: string): number[] {
  return version
    .trim()
    .split('.')
    .map((chunk) => {
      const n = Number.parseInt(chunk.replace(/[^0-9].*$/, ''), 10)
      return Number.isFinite(n) ? n : 0
    })
}

/** Negative if a < b, 0 if equal, positive if a > b. */
export function compareVersions(a: string, b: string): number {
  const left = parts(a)
  const right = parts(b)
  const len = Math.max(left.length, right.length)
  for (let i = 0; i < len; i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

/** True when `remote` is a strictly newer version than `current`. */
export function isNewerVersion(remote: string, current: string): boolean {
  if (!remote.trim() || !current.trim()) return false
  return compareVersions(remote, current) > 0
}
