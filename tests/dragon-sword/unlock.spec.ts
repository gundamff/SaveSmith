import { describe, expect, it } from 'vitest'
import { exportSqlite, openSqlite, type SqlJsDb } from '../../src/games/dragon-sword/db/sqlite'
import { applySave } from '../../src/games/dragon-sword/model/applySave'
import { isEarnableCharacter } from '../../src/games/dragon-sword/model/characters'
import { loadSave } from '../../src/games/dragon-sword/model/loadSave'
import type { DragonSwordState } from '../../src/games/dragon-sword/model/types'

const META = {
  relativePath: '1/1_Slot1.db',
  salt: new Uint8Array(16),
  plaintextBase: new Uint8Array(4096)
}

const PLAYABLE = [
  10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10011, 10014, 10015, 10016, 10017, 10019,
  10020, 10022, 10028, 10029, 10030, 10032, 10033, 10036, 10037
]

async function makeUnlockDb(): Promise<SqlJsDb> {
  const db = await openSqlite(new Uint8Array())
  db.run(`CREATE TABLE tb_character (
    USER_DBID INTEGER NOT NULL DEFAULT 0,
    CHARACTER_CID INTEGER NOT NULL DEFAULT 0,
    LEVEL INTEGER NOT NULL DEFAULT 1,
    EXP INTEGER NOT NULL DEFAULT 0,
    ASCEND INTEGER NOT NULL DEFAULT 1,
    HP INTEGER NOT NULL DEFAULT 0,
    TRANSCEND INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (USER_DBID, CHARACTER_CID)
  )`)
  db.run(
    'INSERT INTO tb_character (USER_DBID, CHARACTER_CID, LEVEL, EXP, ASCEND, HP, TRANSCEND) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [1000, 10002, 12, 3400, 1, 42, 2]
  )
  db.run(`CREATE TABLE tb_equip_mount (
    USER_DBID INTEGER NOT NULL DEFAULT 0,
    CHARACTER_CID INTEGER NOT NULL,
    ACC_HEAD INTEGER NOT NULL DEFAULT 0,
    ACC_CHEST INTEGER NOT NULL DEFAULT 0,
    ACC_LEG INTEGER NOT NULL DEFAULT 0,
    ACC_HAND INTEGER NOT NULL DEFAULT 0,
    ACC_FOOT INTEGER NOT NULL DEFAULT 0,
    TALISMAN_1 INTEGER NOT NULL DEFAULT 0,
    TALISMAN_2 INTEGER NOT NULL DEFAULT 0,
    KARMA INTEGER NOT NULL DEFAULT 0,
    VEHICLE INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (USER_DBID, CHARACTER_CID)
  )`)
  db.run('INSERT INTO tb_equip_mount (USER_DBID, CHARACTER_CID, VEHICLE) VALUES (?, ?, ?)', [
    1000, 10002, 0
  ])
  return db
}

function loadFrom(db: SqlJsDb): DragonSwordState {
  return loadSave(db, { ...META, plaintextBase: exportSqlite(db) })
}

describe('playable character earnable set', () => {
  it('marks the 23 live heroes earnable and rejects NPCs, forms, item CIDs, and costumes', () => {
    expect(PLAYABLE).toHaveLength(23)
    for (const cid of PLAYABLE) expect(isEarnableCharacter(cid)).toBe(true)
    expect(isEarnableCharacter(10009)).toBe(false)
    expect(isEarnableCharacter(10018)).toBe(false)
    expect(isEarnableCharacter(10026)).toBe(false)
    expect(isEarnableCharacter(10040)).toBe(false)
    expect(isEarnableCharacter(1110001)).toBe(false)
    expect(isEarnableCharacter(9990002)).toBe(false)
  })
})

describe('character unlock applySave', () => {
  it('INSERTs a missing playable hero and a zeroed tb_equip_mount row', async () => {
    const db = await makeUnlockDb()
    try {
      const state = loadFrom(db)
      state.characters.push({ characterCid: 10015, level: 1, exp: 0, ascend: 0 })
      applySave(db, state)

      const chars = db.exec(
        'SELECT CHARACTER_CID, LEVEL, EXP, ASCEND, HP FROM tb_character ORDER BY CHARACTER_CID'
      )
      expect(chars[0]?.values).toEqual([
        [10002, 12, 3400, 1, 42],
        [10015, 1, 0, 0, 0]
      ])
      const mounts = db.exec(
        'SELECT CHARACTER_CID, VEHICLE, KARMA FROM tb_equip_mount ORDER BY CHARACTER_CID'
      )
      expect(mounts[0]?.values).toEqual([
        [10002, 0, 0],
        [10015, 0, 0]
      ])
    } finally {
      db.close()
    }
  })

  it('does not INSERT NPC, unused, or unknown CIDs', async () => {
    const db = await makeUnlockDb()
    try {
      const state = loadFrom(db)
      state.characters.push({ characterCid: 10009, level: 1, exp: 0, ascend: 0 })
      state.characters.push({ characterCid: 10018, level: 1, exp: 0, ascend: 0 })
      state.characters.push({ characterCid: 10099, level: 1, exp: 0, ascend: 0 })
      applySave(db, state)
      const rows = db.exec('SELECT CHARACTER_CID FROM tb_character ORDER BY CHARACTER_CID')
      expect(rows[0]?.values).toEqual([[10002]])
      const mounts = db.exec('SELECT CHARACTER_CID FROM tb_equip_mount ORDER BY CHARACTER_CID')
      expect(mounts[0]?.values).toEqual([[10002]])
    } finally {
      db.close()
    }
  })

  it('UPDATEs an owned hero in place and leaves HP', async () => {
    const db = await makeUnlockDb()
    try {
      const state = loadFrom(db)
      const owned = state.characters[0]
      expect(owned).toBeTruthy()
      if (owned) {
        owned.level = 20
        owned.exp = 9
        owned.ascend = 2
      }
      applySave(db, state)
      const rows = db.exec(
        'SELECT CHARACTER_CID, LEVEL, EXP, ASCEND, HP, TRANSCEND FROM tb_character'
      )
      expect(rows[0]?.values).toEqual([[10002, 20, 9, 2, 42, 2]])
    } finally {
      db.close()
    }
  })
})
