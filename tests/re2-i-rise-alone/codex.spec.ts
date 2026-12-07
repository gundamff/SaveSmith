import { describe, expect, it } from 'vitest'
import { openBagFromCipher } from '../../src/games/re2-i-rise-alone/model/bag'
import {
  readUnlockAllVideo,
  writeUnlockAllVideo
} from '../../src/games/re2-i-rise-alone/model/codex'
import { makeCipherFixture } from './fixtures'

describe('re2ira codex', () => {
  it('defaults false when key missing; writes True/False strings', () => {
    const { bag } = openBagFromCipher(makeCipherFixture())
    expect(readUnlockAllVideo(bag)).toBe(false)
    writeUnlockAllVideo(bag, true)
    expect(bag.get('IsUnLockAllVideo')).toBe('True')
    expect(readUnlockAllVideo(bag)).toBe(true)
    writeUnlockAllVideo(bag, false)
    expect(bag.get('IsUnLockAllVideo')).toBe('False')
    expect(readUnlockAllVideo(bag)).toBe(false)
  })
})