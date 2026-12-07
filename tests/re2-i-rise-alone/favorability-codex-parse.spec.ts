import { describe, expect, it } from 'vitest'
import { decryptSaveDat } from '../../src/games/re2-i-rise-alone/crypto/aesEcb'
import {
  fillFavorability,
  parse,
  serialize,
  setFavorability,
  setUnlockAllVideo
} from '../../src/games/re2-i-rise-alone/parse'
import { AUTO_SLOT_ID, makeCipherFixture, MANUAL_SLOT_ID } from './fixtures'

describe('re2ira favorability+codex parse', () => {
  it('edits favorability on slot and unlock flag on outer; both land in cipher', () => {
    const bytes = makeCipherFixture()
    const state = parse([{ relativePath: 'SaveData.dat', bytes }], { slotId: MANUAL_SLOT_ID })
    expect(state.unlockAllVideo).toBe(false)
    setFavorability(state, 'MMFavorability', 88)
    setUnlockAllVideo(state, true)
    expect(state.dirty).toBe(true)
    const out = serialize(state)
    const plain = new TextDecoder().decode(decryptSaveDat(out[0]!.bytes))
    const bag = JSON.parse(plain) as Record<string, string>
    expect(bag.IsUnLockAllVideo).toBe('True')
    const slot = JSON.parse(bag[`${MANUAL_SLOT_ID}_Data`]!) as { Data: Record<string, string> }
    expect(slot.Data.property_Property_MMFavorability).toBe('88')
  })

  it('setUnlockAllVideo alone does not dirty the slot', () => {
    const bytes = makeCipherFixture()
    const state = parse([{ relativePath: 'SaveData.dat', bytes }], { slotId: MANUAL_SLOT_ID })
    const plainBefore = new TextDecoder().decode(decryptSaveDat(bytes))
    const bagBefore = JSON.parse(plainBefore) as Record<string, string>
    const slotDataBefore = bagBefore[`${MANUAL_SLOT_ID}_Data`]!

    setUnlockAllVideo(state, true)
    expect(state.dirtySlot).toBe(false)
    expect(state.dirty).toBe(true)

    const out = serialize(state)
    const plain = new TextDecoder().decode(decryptSaveDat(out[0]!.bytes))
    const bag = JSON.parse(plain) as Record<string, string>
    expect(bag[`${MANUAL_SLOT_ID}_Data`]).toBe(slotDataBefore)
    expect(bag.IsUnLockAllVideo).toBe('True')
  })

  it('fillFavorability upserts all keys on current slot', () => {
    const state = parse([{ relativePath: 'SaveData.dat', bytes: makeCipherFixture() }], {
      slotId: AUTO_SLOT_ID
    })
    fillFavorability(state)
    expect(state.favorability.LJFavorability).toBe(999)
  })
})