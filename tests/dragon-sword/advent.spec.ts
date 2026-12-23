import { describe, expect, it } from 'vitest'
import { exportSqlite, openSqlite, type SqlJsDb } from '../../src/games/dragon-sword/db/sqlite'
import { applySave } from '../../src/games/dragon-sword/model/applySave'
import { loadSave } from '../../src/games/dragon-sword/model/loadSave'
import { decryptSqlCipher, encryptSqlCipher } from '../../src/games/dragon-sword/crypto/sqlcipher'
import { parse, serialize } from '../../src/games/dragon-sword/parse'

const META = {
  relativePath: '1/1_Slot1.db',
  salt: new Uint8Array(16),
  plaintextBase: new Uint8Array(4096)
}

const SQLCIPHER_RESERVED = 80

async function makeAdventDb(): Promise<SqlJsDb> {
  const db = await openSqlite(new Uint8Array())
  db.run(`CREATE TABLE tb_advent_status (
    USER_DBID INTEGER PRIMARY KEY,
    ADV_GRADE INTEGER NOT NULL DEFAULT 1,
    ADV_LEVEL INTEGER NOT NULL DEFAULT 1,
    ADV_EXP INTEGER NOT NULL DEFAULT 0,
    CUR_ADV_DIFFICULTY INTEGER NOT NULL DEFAULT 1,
    ORIGIN_ADV_DIFFICULTY INTEGER NOT NULL DEFAULT 1,
    RESTORE_ADV_DIFFICULTY_UTC_SEC INTEGER NOT NULL DEFAULT 0,
    NICK_NAME TEXT NOT NULL DEFAULT '',
    PLAY_TIME INTEGER NOT NULL DEFAULT 0
  )`)
  db.run(
    `INSERT INTO tb_advent_status (
      USER_DBID, ADV_GRADE, ADV_LEVEL, ADV_EXP, CUR_ADV_DIFFICULTY,
      ORIGIN_ADV_DIFFICULTY, RESTORE_ADV_DIFFICULTY_UTC_SEC, NICK_NAME, PLAY_TIME
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [1000, 4, 26, 157050, 4, 4, 0, '2233', 83636]
  )
  db.run(`CREATE TABLE tb_user (
    USER_DBID INTEGER PRIMARY KEY,
    REGION_CID INTEGER NOT NULL DEFAULT 0,
    SECTION_UID INTEGER NOT NULL DEFAULT 0,
    POS_X REAL NOT NULL DEFAULT 0,
    POS_Y REAL NOT NULL DEFAULT 0,
    POS_Z REAL NOT NULL DEFAULT 0
  )`)
  db.run(
    'INSERT INTO tb_user (USER_DBID, REGION_CID, SECTION_UID, POS_X, POS_Y, POS_Z) VALUES (?, ?, ?, ?, ?, ?)',
    [1000, 7, 11, 1.5, 2.5, 3.5]
  )
  return db
}

function loadFrom(db: SqlJsDb) {
  return loadSave(db, { ...META, plaintextBase: exportSqlite(db) })
}

async function exportSqlCipherPlaintext(db: SqlJsDb): Promise<Uint8Array> {
  const raw = exportSqlite(db)
  raw[20] = SQLCIPHER_RESERVED
  const tmp = await openSqlite(raw)
  tmp.exec('VACUUM')
  const out = exportSqlite(tmp)
  tmp.close()
  out[20] = SQLCIPHER_RESERVED
  return out
}

describe('tb_advent_status crew name and playtime', () => {
  it('loads NICK_NAME and PLAY_TIME seconds from tb_advent_status', async () => {
    const db = await makeAdventDb()
    try {
      const state = loadFrom(db)
      expect(state.nickName).toBe('2233')
      expect(state.playTime).toBe(83636)
    } finally {
      db.close()
    }
  })

  it('updates nick and playtime in place and leaves advent grade/level', async () => {
    const db = await makeAdventDb()
    try {
      const state = loadFrom(db)
      state.nickName = 'Wardens'
      state.playTime = 90000
      applySave(db, state)
      const rows = db.exec(
        'SELECT NICK_NAME, PLAY_TIME, ADV_GRADE, ADV_LEVEL, ADV_EXP FROM tb_advent_status'
      )
      expect(rows[0]?.values[0]).toEqual(['Wardens', 90000, 4, 26, 157050])
    } finally {
      db.close()
    }
  })

  it('round-trips crew name and playtime through SQLCipher serialize', async () => {
    const db = await makeAdventDb()
    db.run('PRAGMA page_size = 4096')
    const plain = await exportSqlCipherPlaintext(db)
    db.close()
    const salt = new Uint8Array(16)
    salt[0] = 0x22
    const file = {
      relativePath: '1000/1000_Slot1.db',
      bytes: encryptSqlCipher(plain, salt)
    }
    const state = await parse([file])
    expect(state.nickName).toBe('2233')
    expect(state.playTime).toBe(83636)
    state.nickName = 'Fianna'
    state.playTime = 3600
    const out = await serialize(state)
    const again = await parse(out)
    expect(again.nickName).toBe('Fianna')
    expect(again.playTime).toBe(3600)
    const dec = decryptSqlCipher(out[0]!.bytes)
    const check = await openSqlite(dec)
    const rows = check.exec('SELECT ADV_LEVEL FROM tb_advent_status')
    check.close()
    expect(rows[0]?.values[0]?.[0]).toBe(26)
  })
})
