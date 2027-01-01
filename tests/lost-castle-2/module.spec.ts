import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import { modules } from '@host/registry'
import { decryptSave, encryptSave } from '../../src/games/lost-castle-2/crypto/tripleDes'
import { lostCastle2Module } from '../../src/games/lost-castle-2'
import { gemBlurb } from '../../src/games/lost-castle-2/catalog/powers'
import blurbs from '../../src/games/lost-castle-2/catalog/gem-blurbs.json'
import {
  addGem,
  equippedHashes,
  maxGemLevels,
  rebuildPlaintext,
  removeGem,
  updateGem
} from '../../src/games/lost-castle-2/model/gems'
import { parse, serialize, validate } from '../../src/games/lost-castle-2/parse'
import { listSlots } from '../../src/games/lost-castle-2/slots'

const NL = '\r\n'
const CIRCLE = 1818871463
const TRIANGLE = 2124285785

function gemText(
  hash: number,
  slot: number,
  power: string,
  level: number,
  sub: { id: string; level: number } | null
): string {
  const subText = sub
    ? `{${NL}          "mSkillLevel": ${sub.level},${NL}          "mPowerType": "${sub.id}",${NL}          "SkillLevel": ${sub.level}${NL}        }`
    : 'null'
  return `{${NL}        "mHashID": ${hash},${NL}        "mIsNewGet": false,${NL}        "mIsFavorite": false,${NL}        "slotType": ${slot},${NL}        "MainPowerData": {${NL}          "mSkillLevel": ${level},${NL}          "mPowerType": "${power}",${NL}          "SkillLevel": ${level}${NL}        },${NL}        "SubPowerData": ${subText}${NL}      }`
}

function documentText(): string {
  const gems = [
    gemText(CIRCLE, 3, 'Gem#A_006', 4, null),
    gemText(TRIANGLE, 1, 'Gem#A_006', 5, { id: 'Gem#B_001', level: 2 }),
    gemText(99, 4, 'Gem#X_005', 1, null)
  ].join(',' + NL + '      ')
  return [
    '{',
    '  "mCharName": "Hunter",',
    '  "mGameTime": 10,',
    '  "mGameDifficulty": 1,',
    '  "mCoin": 12345,',
    '  "mSaveTimeStamp": 134419752109057660,',
    '  "mInscriptionSaveData": {',
    '    "mInscriptionGemList": null',
    '  },',
    '  "mInscriptionMgrSaveData": {',
    '    "mInscriptionGemList": [',
    '      ' + gems,
    '    ],',
    '    "mInscriptionUnlockGroupCountDict": {}',
    '  },',
    '  "mCharacterPresetData": {',
    '    "_recordList": [',
    '      {',
    '        "mAllEquipGemHashID": [1818871463, 0],',
    '        "mGemHashID": 1818871463',
    '      }',
    '    ]',
    '  }',
    '}'
  ].join(NL)
}

function load(plain = documentText()) {
  const bytes = encryptSave(plain)
  const state = parse([{ relativePath: 'SaveData_0', bytes }], { slotId: 'SaveData_0' })
  return { plain, bytes, state }
}

function decryptOut(bytes: Uint8Array): string {
  return decryptSave(bytes)
}

describe('lostCastle2Module catalog / registry', () => {
  it('registers with the GameData locate template', () => {
    expect(lostCastle2Module.id).toBe('lost-castle-2')
    expect(lostCastle2Module.catalog.steamAppId).toBe(2445690)
    expect(lostCastle2Module.locate.windowsPathTemplates[0]).toContain('HunterStudio\\LostCastle2')
    expect(lostCastle2Module.locate.identifyAnyOf).toContain('SaveData_0')
    expect(modules.map((m) => m.id)).toContain('lost-castle-2')
  })
})

describe('lost castle 2 parse / serialize', () => {
  it('rebuilds the original plaintext and returns the original file bytes', () => {
    const { plain, bytes, state } = load()
    expect(state.gems).toHaveLength(3)
    expect(rebuildPlaintext(state)).toBe(plain)
    expect(validate(state)).toEqual([])
    const out = serialize(state)
    expect(out).toHaveLength(1)
    expect(out[0]!.bytes).toEqual(bytes)
  })

  it('raises one stone level and leaves the rest of the document alone', () => {
    const { bytes, state } = load()
    updateGem(state, 0, { mainLevel: 5 })
    expect(validate(state)).toEqual([])
    const out = serialize(state)
    expect(out[0]!.bytes).not.toEqual(bytes)
    const doc = JSON.parse(decryptOut(out[0]!.bytes)) as {
      mCoin: number
      mInscriptionMgrSaveData: { mInscriptionGemList: Array<{ mHashID: number; MainPowerData: { mSkillLevel: number; SkillLevel: number; mPowerType: string }; SubPowerData: { mPowerType: string } | null }> }
    }
    expect(doc.mCoin).toBe(12345)
    const edited = doc.mInscriptionMgrSaveData.mInscriptionGemList[0]!
    expect(edited.mHashID).toBe(CIRCLE)
    expect(edited.MainPowerData.mSkillLevel).toBe(5)
    expect(edited.MainPowerData.SkillLevel).toBe(5)
    expect(edited.MainPowerData.mPowerType).toBe('Gem#A_006')
    const other = doc.mInscriptionMgrSaveData.mInscriptionGemList[1]!
    expect(other.mHashID).toBe(TRIANGLE)
    expect(other.SubPowerData?.mPowerType).toBe('Gem#B_001')
  })

  it('advances mSaveTimeStamp when a gem changes', () => {
    const { state } = load()
    updateGem(state, 0, { mainLevel: 5 })
    const text = decryptOut(serialize(state)[0]!.bytes)
    const stamp = text.match(/"mSaveTimeStamp":\s*(-?\d+)/)?.[1]
    expect(stamp).toBe('134419752119057660')
  })

  it('uses the unpacked shape table and each affix cap', () => {
    const { state } = load()
    expect(state.legalMain[3]).toContain('Gem#S_019')
    expect(state.legalMain[3]).toContain('Gem#A_006')
    expect(state.legalMain[3]).not.toContain('Gem#S_001')
    expect(state.legalMain[1]).toContain('Gem#S_001')
    expect(state.legalMain[4]).toContain('Gem#X_005')
    expect(state.legalSub[3]).toContain('Gem#A_006')
    expect(state.legalSub[3]).toContain('Gem#S_001')
    expect(state.legalSub[1]).toContain('Gem#A_006')
    expect(state.legalSub[3]).not.toContain('Gem#X_005')

    updateGem(state, 0, { mainId: 'Gem#S_001' })
    expect(validate(state).some((issue) => issue.code === 'LC2_AFFIX')).toBe(true)

    updateGem(state, 0, { mainId: 'Gem#A_006', mainLevel: 5 })
    expect(validate(state)).toEqual([])
    updateGem(state, 0, { mainLevel: 6 })
    expect(validate(state).some((issue) => issue.code === 'LC2_LEVEL')).toBe(true)
    updateGem(state, 0, { mainLevel: 10 })
    expect(validate(state).some((issue) => issue.code === 'LC2_LEVEL')).toBe(true)

    updateGem(state, 0, { mainId: 'Gem#A_010', mainLevel: 5 })
    expect(validate(state)).toEqual([])
    updateGem(state, 0, { mainLevel: 6 })
    expect(validate(state).some((issue) => issue.code === 'LC2_LEVEL')).toBe(true)

    const hex = load()
    updateGem(hex.state, 2, { mainLevel: 2 })
    expect(validate(hex.state).some((issue) => issue.code === 'LC2_LEVEL')).toBe(true)

    expect(hex.state.legalSub[4]).toBeUndefined()
    updateGem(hex.state, 2, { mainLevel: 1, subId: 'Gem#X_001', subLevel: 1 })
    expect(validate(hex.state).some((issue) => issue.code === 'LC2_AFFIX')).toBe(true)
  })

  it('fills every stone to the level the game keeps', () => {
    const { state } = load()
    expect(maxGemLevels(state)).toBe(2)
    expect(state.gems[0]!.mainLevel).toBe(5)
    expect(state.gems[1]!.mainLevel).toBe(5)
    expect(state.gems[1]!.subLevel).toBe(5)
    expect(state.gems[2]!.mainLevel).toBe(1)
    expect(state.gems[2]!.subId).toBeNull()
    expect(validate(state)).toEqual([])
    expect(maxGemLevels(state)).toBe(0)

    const high = load()
    updateGem(high.state, 0, { mainLevel: 10 })
    expect(maxGemLevels(high.state)).toBe(2)
    expect(high.state.gems[0]!.mainLevel).toBe(5)
    expect(validate(high.state)).toEqual([])
  })

  it('marks sockets and keeps effect text free of markup', () => {
    const { state } = load()
    expect(equippedHashes(state).has(CIRCLE)).toBe(true)
    expect(equippedHashes(state).has(TRIANGLE)).toBe(false)
    updateGem(state, 0, { slotType: 1, mainId: 'Gem#S_001' })
    expect(equippedHashes(state).has(CIRCLE)).toBe(false)

    for (const id of Object.keys(blurbs)) {
      expect(gemBlurb(id, 'zh'), id).not.toMatch(/[<>]/)
      expect(gemBlurb(id, 'en'), id).not.toMatch(/[<>]/)
    }
    expect(gemBlurb('Gem#A_006', 'zh')).toContain('失衡')
    expect(gemBlurb('Gem#A_001', 'zh')).toContain('闪避')
  })

  it('accepts a sub affix from another shape, and keeps it after a shape change', () => {
    const { state } = load()
    updateGem(state, 0, { subId: 'Gem#S_001', subLevel: 1 })
    expect(validate(state)).toEqual([])
    expect(state.gems[0]!.subId).toBe('Gem#S_001')

    updateGem(state, 0, { slotType: 1, mainId: 'Gem#S_001' })
    expect(validate(state)).toEqual([])
    expect(state.gems[0]!.subId).toBe('Gem#S_001')
    expect(state.gems[0]!.slotType).toBe(1)
  })

  it('rejects a shape the affix does not belong to, and unequips after a legal swap', () => {
    const blocked = load()
    updateGem(blocked.state, 2, { slotType: 3 })
    expect(validate(blocked.state).some((issue) => issue.code === 'LC2_AFFIX')).toBe(true)

    const wrong = load()
    updateGem(wrong.state, 0, { slotType: 1 })
    expect(validate(wrong.state).some((issue) => issue.code === 'LC2_AFFIX')).toBe(true)

    const { state } = load()
    updateGem(state, 0, { slotType: 1, mainId: 'Gem#S_001' })
    expect(validate(state)).toEqual([])
    const doc = JSON.parse(decryptOut(serialize(state)[0]!.bytes)) as {
      mCharacterPresetData: { _recordList: Array<{ mAllEquipGemHashID: number[]; mGemHashID: number }> }
      mInscriptionMgrSaveData: { mInscriptionGemList: Array<{ mHashID: number; slotType: number }> }
    }
    expect(doc.mInscriptionMgrSaveData.mInscriptionGemList[0]!.slotType).toBe(1)
    expect(doc.mCharacterPresetData._recordList[0]!.mGemHashID).toBe(0)
    expect(doc.mCharacterPresetData._recordList[0]!.mAllEquipGemHashID).toEqual([0, 0])
  })

  it('deletes a stone and clears hash references', () => {
    const { state } = load()
    removeGem(state, 0)
    const doc = JSON.parse(decryptOut(serialize(state)[0]!.bytes)) as {
      mCoin: number
      mInscriptionMgrSaveData: { mInscriptionGemList: Array<{ mHashID: number }> }
      mCharacterPresetData: { _recordList: Array<{ mGemHashID: number }> }
    }
    expect(doc.mCoin).toBe(12345)
    expect(doc.mInscriptionMgrSaveData.mInscriptionGemList.map((g) => g.mHashID)).toEqual([TRIANGLE, 99])
    expect(doc.mCharacterPresetData._recordList[0]!.mGemHashID).toBe(0)
  })

  it('adds a same-shape stone with a new hash, and add-then-delete is a no-op', () => {
    const { bytes, state } = load()
    const before = state.gems.length
    addGem(state, 3)
    expect(state.gems).toHaveLength(before + 1)
    const added = state.gems[before]!
    expect(added.added).toBe(true)
    expect(added.hashId).not.toBe(CIRCLE)
    expect(validate(state)).toEqual([])
    const doc = JSON.parse(decryptOut(serialize(state)[0]!.bytes)) as {
      mInscriptionMgrSaveData: { mInscriptionGemList: Array<{ mHashID: number; slotType: number }> }
    }
    expect(doc.mInscriptionMgrSaveData.mInscriptionGemList).toHaveLength(4)
    expect(doc.mInscriptionMgrSaveData.mInscriptionGemList[3]!.slotType).toBe(3)
    expect(doc.mInscriptionMgrSaveData.mInscriptionGemList[3]!.mHashID).toBe(added.hashId)

    const again = load()
    const index = addGem(again.state, 1)
    removeGem(again.state, index)
    expect(serialize(again.state)[0]!.bytes).toEqual(bytes)
  })

  it('rejects a duplicate hash', () => {
    const { state } = load()
    state.gems[1]!.hashId = state.gems[0]!.hashId
    expect(validate(state).some((issue) => issue.code === 'LC2_HASH')).toBe(true)
  })

  it('lists an empty slot as unreadable and mirrors only identical bytes', () => {
    const { bytes } = load()
    const other = encryptSave(documentText().replace('"mCoin": 12345', '"mCoin": 1'))
    const slots = listSlots({
      dir: 'GameData',
      files: [
        { relativePath: 'SaveData_0', bytes },
        { relativePath: '136330193/SaveData_0', bytes },
        { relativePath: '99/SaveData_0', bytes: other },
        { relativePath: 'SaveData_2', bytes: new Uint8Array() }
      ]
    })
    const slot0 = slots.find((s) => s.id === 'SaveData_0')
    expect(slot0?.readable).toBe(true)
    expect(slot0?.title).toBe('Hunter · 3')
    expect(slot0?.sessionFiles).toEqual(['SaveData_0', '136330193/SaveData_0'])
    const empty = slots.find((s) => s.id === 'SaveData_2')
    expect(empty).toMatchObject({ exists: true, readable: false })

    const state = parse(
      [
        { relativePath: 'SaveData_0', bytes },
        { relativePath: '136330193/SaveData_0', bytes }
      ],
      { slotId: 'SaveData_0' }
    )
    updateGem(state, 0, { mainLevel: 5 })
    const out = serialize(state)
    expect(out.map((f) => f.relativePath)).toEqual(['SaveData_0', '136330193/SaveData_0'])
    expect(out[1]!.bytes).toEqual(out[0]!.bytes)
  })

  it('marks a file that is not a save as unreadable', () => {
    const slots = listSlots({
      dir: 'GameData',
      files: [{ relativePath: 'SaveData_1', bytes: new TextEncoder().encode('not-a-save') }]
    })
    expect(slots[0]).toMatchObject({ id: 'SaveData_1', readable: false })
  })

  const realPath = process.env.LC2_SAVE
  it.skipIf(!realPath)('real save rebuilds plaintext and zero-edit bytes', () => {
    const bytes = new Uint8Array(fs.readFileSync(realPath!))
    const state = parse([{ relativePath: 'SaveData_0', bytes }], { slotId: 'SaveData_0' })
    expect(state.gems.length).toBeGreaterThan(0)
    expect(rebuildPlaintext(state)).toBe(state.plaintext)
    expect(serialize(state)[0]!.bytes).toEqual(bytes)
    expect(validate(state)).toEqual([])
    expect(state.legalSub[3]).toContain('Gem#S_001')
    expect(state.legalMain[3]).not.toContain('Gem#S_001')
  })
})
