/**
 * Optional local smoke against a real DragonSword slot db.
 * Set DSA_TEST_SAVE to a copy path; CI leaves it unset and skips.
 * Never commit real save files.
 */
import { copyFile, mkdtemp, readFile, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { basename, join } from 'path'
import { describe, expect, it } from 'vitest'
import { decryptSqlCipher } from '../../src/games/dragon-sword/crypto/sqlcipher'
import { openSqlite } from '../../src/games/dragon-sword/db/sqlite'
import { parse, serialize } from '../../src/games/dragon-sword/parse'

const savePath = process.env.DSA_TEST_SAVE

describe.skipIf(!savePath)('dragon-sword real-save smoke (local only)', () => {
  it('parse → bump currency +1 → serialize → decrypt → SELECT matches', async () => {
    const src = savePath!
    const workDir = await mkdtemp(join(tmpdir(), 'dsa-smoke-'))
    try {
      const workCopy = join(workDir, basename(src))
      await copyFile(src, workCopy)

      const bytes = new Uint8Array(await readFile(workCopy))
      const relativePath = `136330193/${basename(src)}`

      const state = await parse([{ relativePath, bytes }])
      expect(state.currencies.length).toBeGreaterThan(0)
      expect(state.nickName.length).toBeGreaterThan(0)
      expect(Number.isInteger(state.playTime)).toBe(true)

      const row = state.currencies[0]!
      const before = row.amount
      row.amount = before + 1
      const nickBefore = state.nickName
      const playBefore = state.playTime
      state.nickName = 'SmokeCrew'
      state.playTime = playBefore + 60
      const unlockCid = 10015
      const hadUnlock = state.characters.some((row) => row.characterCid === unlockCid)
      if (!hadUnlock) {
        state.characters.push({ characterCid: unlockCid, level: 1, exp: 0, ascend: 0 })
      }

      const out = await serialize(state)
      expect(out).toHaveLength(1)

      const db = await openSqlite(decryptSqlCipher(out[0]!.bytes))
      try {
        const result = db.exec(
          `SELECT AMOUNT FROM tb_currency WHERE USER_DBID = ${state.userDbid} AND ITEM_CID = ${row.itemCid}`
        )
        expect(result[0]?.values[0]?.[0]).toBe(before + 1)
        const advent = db.exec(
          `SELECT NICK_NAME, PLAY_TIME FROM tb_advent_status WHERE USER_DBID = ${state.userDbid}`
        )
        expect(advent[0]?.values[0]).toEqual(['SmokeCrew', playBefore + 60])
        expect(nickBefore).not.toBe('SmokeCrew')
        const unlocked = db.exec(
          `SELECT CHARACTER_CID FROM tb_character WHERE USER_DBID = ${state.userDbid} AND CHARACTER_CID = ${unlockCid}`
        )
        expect(unlocked[0]?.values[0]?.[0]).toBe(unlockCid)
        const mount = db.exec(
          `SELECT CHARACTER_CID FROM tb_equip_mount WHERE USER_DBID = ${state.userDbid} AND CHARACTER_CID = ${unlockCid}`
        )
        expect(mount[0]?.values[0]?.[0]).toBe(unlockCid)
      } finally {
        db.close()
      }
    } finally {
      await rm(workDir, { recursive: true, force: true })
    }
  })
})
