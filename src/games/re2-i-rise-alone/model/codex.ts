import type { StringBag } from './bag'

export const UNLOCK_ALL_VIDEO_KEY = 'IsUnLockAllVideo'

export function readUnlockAllVideo(bag: StringBag): boolean {
  const v = bag.get(UNLOCK_ALL_VIDEO_KEY)
  if (v === undefined) return false
  return v === 'True' || v === 'true'
}

export function writeUnlockAllVideo(bag: StringBag, enabled: boolean): void {
  bag.set(UNLOCK_ALL_VIDEO_KEY, enabled ? 'True' : 'False')
}