import { debugLogEvent } from '../logger'

const PREFIX = 'remote-manifest'

/** Best-effort debug line; never throws. */
export function remoteDebug(message: string): void {
  debugLogEvent('info', `${PREFIX}: ${message}`)
}

/** Short stable label for mirror URLs (no secrets). */
export function sourceLabel(url: string): string {
  if (url.includes('gitee.com') || url.includes('giteeusercontent.com')) return 'gitee'
  if (url.includes('raw.githubusercontent.com') || url.includes('github.com')) return 'github'
  return 'other'
}
