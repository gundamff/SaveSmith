import { describe, expect, it } from 'vitest'
import { ModuleError } from '../../src/sdk/error'
import {
  addInventoryItem,
  createSaveModel,
  getSelectedSlot,
  isEditableSlotName,
  parseEditableSlot,
  projectBossRecords,
  projectDeathMeta,
  projectInventory,
  projectResources,
  removeInventoryItem,
  selectSlot,
  serializeDirtySlots,
  setAllExistingMaterials,
  setBossBestTimeSeconds,
  setBossDeathCount,
  setBossDifficultyKey,
  setDiedTimes,
  setDust,
  setInventoryAmount,
  setMaterialAmount,
  projectProgress,
  setCycleDisplay,
  setGameTimeSeconds,
  validateSaveModel,
  type PbzEditableSlot
} from '../../src/games/phantom-blade-zero/model/saveModel'
import { getBossDisplayName } from '../../src/games/phantom-blade-zero/catalog/bosses'

const encoder = new TextEncoder()

function payload(document: unknown): Uint8Array {
  return encoder.encode(JSON.stringify(document))
}

function document(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    UnknownRoot: { preserved: true },
    Player: { Dust: 10, title: 'unknown-player-field' },
    PBZGameSystem: { CycleCount: 2 },
    Inventory: {
      inventoryExtra: 'preserved',
      InventoryInfos: {
        Weapon_Material_02: {
          CurrentAmount: 3,
          MaxAmount: 35,
          FirstAddTime: '2026.10.30-18.20.30',
          DirtyTime: '2026.10.30-18.20.30',
          AcquiredCycle: 1,
          extra: { preserved: true }
        },
        Weapon_Material_01: {
          CurrentAmount: 7,
          MaxAmount: 7,
          FirstAddTime: '2026.10.30-18.20.30',
          DirtyTime: '2026.10.30-18.20.30',
          AcquiredCycle: 1
        },
        Item_Traversing: {
          CurrentAmount: 2,
          MaxAmount: 10,
          FirstAddTime: '2026.10.30-18.20.30',
          DirtyTime: '2026.10.30-18.20.30',
          AcquiredCycle: 1
        },
        Quest_Item: {
          CurrentAmount: 1,
          MaxAmount: 1
        }
      }
    },
    ...overrides
  }
}

function slot(name = 'ManualSave1', overrides: Record<string, unknown> = {}): PbzEditableSlot {
  return parseEditableSlot(name, payload(document(overrides)))
}

function expectModuleError(action: () => unknown, code: string, args?: Array<string | number>): void {
  try {
    action()
    throw new Error('expected ModuleError')
  } catch (error) {
    expect(error).toBeInstanceOf(ModuleError)
    expect((error as ModuleError).code).toBe(code)
    if (args) expect((error as ModuleError).args).toEqual(args)
  }
}

function localDateWithYear(year: number): Date {
  const value = new Date(0)
  value.setFullYear(year, 0, 2)
  value.setHours(3, 4, 5, 0)
  return value
}

describe('phantom-blade-zero save model', () => {
  it('recognizes numbered AutoSave, ManualSave, and NightmareRun slots', () => {
    expect(isEditableSlotName('AutoSave0')).toBe(true)
    expect(isEditableSlotName('ManualSave42')).toBe(true)
    expect(isEditableSlotName('NightmareRun0')).toBe(true)
    expect(isEditableSlotName('NightmareRun12')).toBe(true)
    expect(isEditableSlotName('__Advanced__')).toBe(false)
    expect(isEditableSlotName('__Achievements__')).toBe(false)
    expect(isEditableSlotName('ManualSave')).toBe(false)
    expect(isEditableSlotName('NightmareRun')).toBe(false)
    expect(isEditableSlotName('nightmarerun0')).toBe(false)
    expect(isEditableSlotName('Unknown1')).toBe(false)
  })

  it('rejects parsing read-only slot names', () => {
    expectModuleError(
      () => parseEditableSlot('__Advanced__', payload(document())),
      'PBZ_SLOT_READ_ONLY',
      ['__Advanced__']
    )
  })

  it.each([
    ['invalid UTF-8', new Uint8Array([0xc3, 0x28])],
    ['invalid JSON', encoder.encode('{')],
    ['array root', payload([])],
    ['null root', payload(null)],
    ['missing Player', payload({})],
    ['non-object Player', payload({ Player: [] })],
    ['non-integer Dust', payload({ Player: { Dust: 1.5 } })],
    ['negative Dust', payload({ Player: { Dust: -1 } })],
    ['non-object Inventory', payload({ Player: { Dust: 1 }, Inventory: [] })],
    [
      'non-object InventoryInfos',
      payload({ Player: { Dust: 1 }, Inventory: { InventoryInfos: null } })
    ]
  ])('rejects %s as invalid JSON structure', (_label, bytes) => {
    expectModuleError(
      () => parseEditableSlot('AutoSave1', bytes),
      'PBZ_INVALID_JSON',
      ['AutoSave1']
    )
  })

  it('keeps Dust the game already stored above the editor cap', () => {
    const live = 528_109_333
    const editable = parseEditableSlot('AutoSave0', payload({ Player: { Dust: live } }))
    expect(projectResources(editable).dust).toBe(live)

    const model = createSaveModel([editable])
    selectSlot(model, editable.name)
    expect(validateSaveModel(model)).toEqual([])

    setDust(model, editable.name, live)
    expect(editable.dirty).toBe(false)
    expectModuleError(() => setDust(model, editable.name, live + 1), 'PBZ_INVALID_EDIT')
    expect(editable.dirty).toBe(false)

    setDust(model, editable.name, 100_000_000)
    expect(projectResources(editable).dust).toBe(100_000_000)
    const saved = JSON.parse(
      new TextDecoder().decode(serializeDirtySlots(model).get(editable.name)!)
    ) as { Player: { Dust: number } }
    expect(saved.Player.Dust).toBe(100_000_000)
  })

  it('projects eligible materials in stable id order and returns snapshots', () => {
    const editable = slot()
    const first = projectResources(editable)

    expect(first).toEqual({
      dust: 10,
      materials: [
        { id: 'Weapon_Material_01', currentAmount: 7, maxAmount: 7 },
        { id: 'Weapon_Material_02', currentAmount: 3, maxAmount: 35 }
      ]
    })

    first.materials[0]!.currentAmount = 999
    expect(projectResources(editable).materials[0]!.currentAmount).toBe(7)
  })

  it('excludes pseudo-materials and malformed material entries', () => {
    const editable = slot('ManualSave2', {
      Inventory: {
        InventoryInfos: {
          Weapon_Material_03: {
            CurrentAmount: 1,
            MaxAmount: 2,
            FirstAddTime: '2026.10.30-18.20.30',
            DirtyTime: '2026.10.30-18.20.30',
            AcquiredCycle: 1
          },
          Weapon_Material_04: [],
          Weapon_Material_05: { CurrentAmount: 1 },
          Weapon_Material_06: { CurrentAmount: 1.5, MaxAmount: 2 },
          Weapon_Material_NotCataloged: { CurrentAmount: 1, MaxAmount: 2 },
          Other: { CurrentAmount: 1, MaxAmount: 2 }
        }
      }
    })

    expect(projectResources(editable).materials).toEqual([
      { id: 'Weapon_Material_03', currentAmount: 1, maxAmount: 2 }
    ])
  })

  it('treats missing inventory as no materials without creating it', () => {
    const editable = slot('AutoSave2', { Inventory: undefined })
    delete editable.document.Inventory

    expect(projectResources(editable)).toEqual({ dust: 10, materials: [] })
    const model = createSaveModel([editable])
    setAllExistingMaterials(model, editable.name)
    expect(editable.document).not.toHaveProperty('Inventory')
    expect(editable.dirty).toBe(false)
  })

  it('edits Dust within bounds and dirties only on a real change', () => {
    const editable = slot()
    const model = createSaveModel([editable])

    setDust(model, editable.name, 10)
    expect(editable.dirty).toBe(false)
    setDust(model, editable.name, 0)
    expect(projectResources(editable).dust).toBe(0)
    expect(editable.dirty).toBe(true)
    setDust(model, editable.name, 99_999_999)
    expect(projectResources(editable).dust).toBe(99_999_999)
  })

  it.each([-1, 1.5, 100_000_000, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid Dust target %s',
    (value) => {
      const editable = slot()
      const model = createSaveModel([editable])
      expectModuleError(() => setDust(model, editable.name, value), 'PBZ_INVALID_EDIT')
      expect(projectResources(editable).dust).toBe(10)
      expect(editable.dirty).toBe(false)
    }
  )

  it('raises MaxAmount on increase, preserves it on decrease, and ignores same value', () => {
    const editable = slot()
    const model = createSaveModel([editable])

    setMaterialAmount(model, editable.name, 'Weapon_Material_02', 40)
    expect(projectResources(editable).materials[1]).toEqual({
      id: 'Weapon_Material_02',
      currentAmount: 40,
      maxAmount: 40
    })
    setMaterialAmount(model, editable.name, 'Weapon_Material_02', 2)
    expect(projectResources(editable).materials[1]!.maxAmount).toBe(40)

    const clean = slot('AutoSave3')
    const cleanModel = createSaveModel([clean])
    setMaterialAmount(cleanModel, clean.name, 'Weapon_Material_01', 7)
    expect(clean.dirty).toBe(false)
  })

  it.each([-1, 1.5, 10_000, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid material target %s without changing keys',
    (value) => {
      const editable = slot()
      const model = createSaveModel([editable])
      const infos = (
        editable.document.Inventory as Record<string, unknown>
      ).InventoryInfos as Record<string, unknown>
      const keys = Object.keys(infos)

      expectModuleError(
        () => setMaterialAmount(model, editable.name, 'Weapon_Material_01', value),
        'PBZ_INVALID_EDIT'
      )
      expect(Object.keys(infos)).toEqual(keys)
      expect(editable.dirty).toBe(false)
    }
  )

  it('rejects absent, non-whitelisted, and structurally changed material ids', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (
      editable.document.Inventory as Record<string, unknown>
    ).InventoryInfos as Record<string, unknown>
    const keys = Object.keys(infos)

    expectModuleError(
      () => setMaterialAmount(model, editable.name, 'Weapon_Material_Missing', 1),
      'PBZ_INVALID_EDIT',
      ['Weapon_Material_Missing']
    )
    expectModuleError(
      () => setMaterialAmount(model, editable.name, 'Quest_Item', 1),
      'PBZ_INVALID_EDIT',
      ['Quest_Item']
    )
    ;(infos.Weapon_Material_01 as Record<string, unknown>).MaxAmount = 'broken'
    expectModuleError(
      () => setMaterialAmount(model, editable.name, 'Weapon_Material_01', 1),
      'PBZ_INVALID_EDIT',
      ['Weapon_Material_01']
    )
    expect(Object.keys(infos)).toEqual(keys)
  })

  it('bulk edits every existing eligible material with default and explicit targets', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (
      editable.document.Inventory as Record<string, unknown>
    ).InventoryInfos as Record<string, unknown>
    const keys = Object.keys(infos)

    setAllExistingMaterials(model, editable.name)
    expect(projectResources(editable).materials.every((item) => item.currentAmount === 9999)).toBe(
      true
    )
    expect(projectResources(editable).materials.every((item) => item.maxAmount === 9999)).toBe(true)
    setAllExistingMaterials(model, editable.name, 4)
    expect(projectResources(editable).materials.every((item) => item.currentAmount === 4)).toBe(true)
    expect(projectResources(editable).materials.every((item) => item.maxAmount === 9999)).toBe(true)
    expect(Object.keys(infos)).toEqual(keys)
  })

  it('selects only existing editable slots without changing dirty state', () => {
    const first = slot('AutoSave1')
    const second = slot('ManualSave2')
    second.dirty = true
    const model = createSaveModel([first, second])

    expect(model.selectedSlotName).toBeNull()
    expect(getSelectedSlot(model)).toBeNull()
    selectSlot(model, second.name)
    expect(getSelectedSlot(model)).toBe(second)
    expect(second.dirty).toBe(true)
    expectModuleError(() => selectSlot(model, 'AutoSave99'), 'PBZ_INVALID_EDIT', ['AutoSave99'])
    expectModuleError(() => selectSlot(model, '__Advanced__'), 'PBZ_INVALID_EDIT', ['__Advanced__'])
  })

  it('parses, selects, and serializes NightmareRun slots like AutoSave', () => {
    const editable = parseEditableSlot('NightmareRun0', payload(document()))
    const model = createSaveModel([editable])
    selectSlot(model, 'NightmareRun0')
    setDust(model, 'NightmareRun0', 100)
    const serialized = serializeDirtySlots(model)
    expect([...serialized.keys()]).toEqual(['NightmareRun0'])
    const result = JSON.parse(new TextDecoder().decode(serialized.get('NightmareRun0')!))
    expect(result.Player.Dust).toBe(100)
  })

  it('serializes only dirty slots and preserves unknown fields', () => {
    const dirty = slot('ManualSave1')
    const clean = slot('AutoSave1')
    const model = createSaveModel([dirty, clean])

    setMaterialAmount(model, dirty.name, 'Weapon_Material_02', 50)
    const serialized = serializeDirtySlots(model)
    expect([...serialized.keys()]).toEqual(['ManualSave1'])

    const result = JSON.parse(new TextDecoder().decode(serialized.get(dirty.name)!))
    expect(result.UnknownRoot).toEqual({ preserved: true })
    expect(result.Player.title).toBe('unknown-player-field')
    expect(result.Inventory.inventoryExtra).toBe('preserved')
    expect(result.Inventory.InventoryInfos.Weapon_Material_02).toMatchObject({
      CurrentAmount: 50,
      MaxAmount: 50,
      FirstAddTime: '2026.10.30-18.20.30',
      extra: { preserved: true }
    })
    expect(result.Inventory.InventoryInfos.Quest_Item).toEqual({
      CurrentAmount: 1,
      MaxAmount: 1
    })
  })

  it('validates selection, duplicate names, Dust, material amount, and MaxAmount relation', () => {
    const first = slot('AutoSave1')
    const duplicate = slot('AutoSave1')
    const model = createSaveModel([first, duplicate])
    model.selectedSlotName = 'ManualSave404'
    ;(first.document.Player as Record<string, unknown>).Dust = -1
    const infos = (
      first.document.Inventory as Record<string, unknown>
    ).InventoryInfos as Record<string, unknown>
    ;(infos.Weapon_Material_01 as Record<string, unknown>).CurrentAmount = 100_000_000
    ;(infos.Weapon_Material_02 as Record<string, unknown>).MaxAmount = -1

    const codes = validateSaveModel(model).map((issue) => issue.code)
    expect(codes).toContain('PBZ_INVALID_SELECTION')
    expect(codes).toContain('PBZ_DUPLICATE_SLOT')
    expect(codes).toContain('PBZ_INVALID_DUST')
    expect(codes).toContain('PBZ_INVALID_MATERIAL_AMOUNT')
    expect(codes).toContain('PBZ_INVALID_MATERIAL_MAX')
  })

  it('accepts live material stacks above the catalog edit cap without blocking the slot', () => {
    const editable = slot('AutoSave0', {
      Inventory: {
        InventoryInfos: {
          Weapon_Material_19: {
            CurrentAmount: 10004,
            MaxAmount: 10004,
            FirstAddTime: '2026.10.30-18.20.30',
            DirtyTime: '2026.10.30-18.20.30',
            AcquiredCycle: 1
          }
        }
      }
    })
    const model = createSaveModel([editable])

    expect(projectInventory(editable, 'weapon-material')).toEqual([
      { id: 'Weapon_Material_19', category: 'weapon-material', currentAmount: 10004, maxAmount: 10004 }
    ])
    expect(validateSaveModel(model)).toEqual([])

    setInventoryAmount(model, editable.name, 'Weapon_Material_19', 10004)
    expect(editable.dirty).toBe(false)
    setInventoryAmount(model, editable.name, 'Weapon_Material_19', 9999)
    expect(
      (
        (editable.document.Inventory as Record<string, Record<string, unknown>>)
          .InventoryInfos.Weapon_Material_19 as Record<string, unknown>
      ).CurrentAmount
    ).toBe(9999)

    expectModuleError(
      () => setInventoryAmount(model, editable.name, 'Weapon_Material_19', 10005),
      'PBZ_INVALID_EDIT'
    )
  })

  it('accepts live stacks where CurrentAmount exceeds MaxAmount and still projects them', () => {
    const editable = slot('AutoSave0', {
      Inventory: {
        InventoryInfos: {
          Weapon_Material_19: {
            CurrentAmount: 50000,
            MaxAmount: 9999,
            FirstAddTime: '2026.10.30-18.20.30',
            DirtyTime: '2026.10.30-18.20.30',
            AcquiredCycle: 1
          },
          Item_Traversing: {
            CurrentAmount: 120,
            MaxAmount: 99,
            FirstAddTime: '2026.10.30-18.20.30',
            DirtyTime: '2026.10.30-18.20.30',
            AcquiredCycle: 1
          }
        }
      }
    })
    const model = createSaveModel([editable])

    expect(projectInventory(editable, 'weapon-material')).toEqual([
      {
        id: 'Weapon_Material_19',
        category: 'weapon-material',
        currentAmount: 50000,
        maxAmount: 9999
      }
    ])
    expect(projectInventory(editable, 'consumable')).toEqual([
      {
        id: 'Item_Traversing',
        category: 'consumable',
        currentAmount: 120,
        maxAmount: 99
      }
    ])
    expect(validateSaveModel(model)).toEqual([])
  })

  it('heals MaxAmount on dirty serialize so death edits are not blocked by oversized stacks', () => {
    const editable = slot('AutoSave0', {
      PBZDeathMeta: { _v: 1, DiedTimes: 10 },
      Inventory: {
        InventoryInfos: {
          Weapon_Material_19: {
            CurrentAmount: 50000,
            MaxAmount: 9999,
            FirstAddTime: '2026.10.30-18.20.30',
            DirtyTime: '2026.10.30-18.20.30',
            AcquiredCycle: 1
          }
        }
      }
    })
    const model = createSaveModel([editable])
    setDiedTimes(model, editable.name, 4)

    const payloads = serializeDirtySlots(model)
    expect(payloads.has(editable.name)).toBe(true)
    const infos = (
      editable.document.Inventory as { InventoryInfos: Record<string, Record<string, unknown>> }
    ).InventoryInfos
    expect(infos.Weapon_Material_19).toMatchObject({
      CurrentAmount: 50000,
      MaxAmount: 50000
    })
    expect((editable.document.PBZDeathMeta as { DiedTimes: number }).DiedTimes).toBe(4)
  })

  it('reports unsafe public document mutations instead of throwing', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    editable.document.Inventory = []

    expect(() => validateSaveModel(model)).not.toThrow()
    expect(validateSaveModel(model).map((issue) => issue.code)).toContain('PBZ_INVALID_INVENTORY')
  })

  it('blocks serialization after direct invalid document mutation', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    setDust(model, editable.name, 11)
    ;(editable.document.Player as Record<string, unknown>).Dust = -1

    expectModuleError(
      () => serializeDirtySlots(model),
      'PBZ_INVALID_EDIT',
      ['PBZ_INVALID_DUST']
    )
  })

  it('projects only catalog-known inventory rows by category', () => {
    const editable = slot()

    expect(projectInventory(editable, 'consumable')).toEqual([
      {
        id: 'Item_Traversing',
        category: 'consumable',
        currentAmount: 2,
        maxAmount: 99
      }
    ])
    expect(projectInventory(editable, 'weapon-material')).toEqual([
      {
        id: 'Weapon_Material_01',
        category: 'weapon-material',
        currentAmount: 7,
        maxAmount: 7
      },
      {
        id: 'Weapon_Material_02',
        category: 'weapon-material',
        currentAmount: 3,
        maxAmount: 35
      }
    ])
    expectModuleError(
      () => projectInventory(editable, 'unsupported' as 'consumable'),
      'PBZ_INVALID_EDIT'
    )
  })

  it('projects, adds, edits, and removes snap-soul materials via InventoryInfos', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const now = new Date(2026, 9, 30, 18, 20, 30)
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos

    expect(projectInventory(editable, 'snap-soul-material')).toEqual([])

    addInventoryItem(model, editable.name, 'TU_02001', 2, now)
    expect(infos.TU_02001).toEqual({
      CurrentAmount: 2,
      MaxAmount: 9999,
      FirstAddTime: '2026.10.30-18.20.30',
      DirtyTime: '2026.10.30-18.20.30',
      AcquiredCycle: 2
    })
    expect(projectInventory(editable, 'snap-soul-material')).toEqual([
      {
        id: 'TU_02001',
        category: 'snap-soul-material',
        currentAmount: 2,
        maxAmount: 9999
      }
    ])

    setInventoryAmount(model, editable.name, 'TU_02001', 5)
    expect(infos.TU_02001).toMatchObject({ CurrentAmount: 5, MaxAmount: 9999 })
    removeInventoryItem(model, editable.name, 'TU_02001')
    expect(infos.TU_02001).toBeUndefined()
    expect(projectInventory(editable, 'snap-soul-material')).toEqual([])
  })

  it.each([
    ['missing CurrentAmount', (record: Record<string, unknown>) => delete record.CurrentAmount],
    ['fractional CurrentAmount', (record: Record<string, unknown>) => {
      record.CurrentAmount = 1.5
    }],
    ['missing MaxAmount', (record: Record<string, unknown>) => delete record.MaxAmount],
    ['negative MaxAmount', (record: Record<string, unknown>) => {
      record.MaxAmount = -1
    }],
    ['missing FirstAddTime', (record: Record<string, unknown>) => delete record.FirstAddTime],
    ['non-string FirstAddTime', (record: Record<string, unknown>) => {
      record.FirstAddTime = 2026
    }],
    ['malformed FirstAddTime', (record: Record<string, unknown>) => {
      record.FirstAddTime = '2026-10-30 18:20:30'
    }],
    ['missing DirtyTime', (record: Record<string, unknown>) => delete record.DirtyTime],
    ['malformed DirtyTime', (record: Record<string, unknown>) => {
      record.DirtyTime = '2026.10.30'
    }],
    ['missing AcquiredCycle', (record: Record<string, unknown>) => delete record.AcquiredCycle],
    ['negative AcquiredCycle', (record: Record<string, unknown>) => {
      record.AcquiredCycle = -1
    }],
    ['fractional AcquiredCycle', (record: Record<string, unknown>) => {
      record.AcquiredCycle = 1.5
    }]
  ])('rejects catalog record with %s across read, edit, add, and save', (_label, mutate) => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    const record = infos.Weapon_Material_02!
    mutate(record)
    const before = structuredClone(record)

    expect(projectInventory(editable, 'weapon-material').some(
      ({ id }) => id === 'Weapon_Material_02'
    )).toBe(false)
    expectModuleError(
      () => setInventoryAmount(model, editable.name, 'Weapon_Material_02', 4),
      'PBZ_INVALID_EDIT'
    )
    expect(record).toEqual(before)
    expectModuleError(
      () => addInventoryItem(model, editable.name, 'Weapon_Material_02', 1),
      'PBZ_INVALID_EDIT'
    )
    expect(record).toEqual(before)
    expect(validateSaveModel(model)).not.toEqual([])
    expectModuleError(() => serializeDirtySlots(model), 'PBZ_INVALID_EDIT')
    expect(record).toEqual(before)
    expect(editable.dirty).toBe(false)
  })

  it('leaves malformed non-catalog records outside validation and serialization gates', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    infos.Item_Piece_Excluded = {
      CurrentAmount: 'broken',
      FirstAddTime: null
    }
    editable.dirty = true

    expect(validateSaveModel(model)).toEqual([])
    expect(serializeDirtySlots(model).has(editable.name)).toBe(true)
  })

  it('edits catalog inventory within category limits and preserves unknown fields', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    const material = infos.Weapon_Material_02 as Record<string, unknown>

    setInventoryAmount(model, editable.name, 'Weapon_Material_02', 40)
    expect(material).toMatchObject({
      CurrentAmount: 40,
      MaxAmount: 40,
      FirstAddTime: '2026.10.30-18.20.30',
      DirtyTime: '2026.10.30-18.20.30',
      AcquiredCycle: 1,
      extra: { preserved: true }
    })
    setInventoryAmount(model, editable.name, 'Item_Traversing', 99)
    expectModuleError(
      () => setInventoryAmount(model, editable.name, 'Item_Traversing', 100),
      'PBZ_INVALID_EDIT'
    )
    expectModuleError(
      () => setInventoryAmount(model, editable.name, 'Quest_Item', 1),
      'PBZ_INVALID_EDIT'
    )
    expectModuleError(
      () => setInventoryAmount(model, editable.name, 'Item_Piece_Anything', 1),
      'PBZ_INVALID_EDIT'
    )
  })

  it('creates the exact canonical record using local calendar fields and current cycle', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const now = new Date(2026, 9, 30, 18, 20, 30)

    addInventoryItem(model, editable.name, 'Weapon_Material_03', 3, now)

    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    expect(infos.Weapon_Material_03).toEqual({
      CurrentAmount: 3,
      MaxAmount: 3,
      FirstAddTime: '2026.10.30-18.20.30',
      DirtyTime: '2026.10.30-18.20.30',
      AcquiredCycle: 2
    })
    addInventoryItem(model, editable.name, 'Weapon_Material_03', 2, now)
    expect(infos.Weapon_Material_03).toMatchObject({ CurrentAmount: 5, MaxAmount: 5 })
    expect(Object.keys(infos).filter((id) => id === 'Weapon_Material_03')).toHaveLength(1)
    expect(editable.dirty).toBe(true)
  })

  it('pads local years below 1000 to exactly four digits', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos

    addInventoryItem(
      model,
      editable.name,
      'Weapon_Material_03',
      1,
      localDateWithYear(42)
    )

    expect(infos.Weapon_Material_03).toMatchObject({
      FirstAddTime: '0042.01.02-03.04.05',
      DirtyTime: '0042.01.02-03.04.05'
    })
  })

  it('atomically rejects representable local years above four digits', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    const before = structuredClone(infos)
    const overFourDigits = localDateWithYear(10_000)

    expect(Number.isNaN(overFourDigits.getTime())).toBe(false)
    expectModuleError(
      () => addInventoryItem(model, editable.name, 'Weapon_Material_02', 1, overFourDigits),
      'PBZ_INVALID_EDIT'
    )
    expectModuleError(
      () => addInventoryItem(model, editable.name, 'Weapon_Material_03', 1, overFourDigits),
      'PBZ_INVALID_EDIT'
    )
    expect(infos).toEqual(before)
    expect(editable.dirty).toBe(false)
  })

  it('adds to an existing item once, updates its dirty time, and rejects overflow atomically', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const now = new Date(2026, 9, 30, 18, 20, 30)
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos

    addInventoryItem(model, editable.name, 'Weapon_Material_02', 2, now)
    expect(infos.Weapon_Material_02).toMatchObject({
      CurrentAmount: 5,
      MaxAmount: 35,
      DirtyTime: '2026.10.30-18.20.30',
      extra: { preserved: true }
    })
    expect(Object.keys(infos).filter((id) => id === 'Weapon_Material_02')).toHaveLength(1)

    const before = structuredClone(infos.Item_Traversing)
    expectModuleError(
      () => addInventoryItem(model, editable.name, 'Item_Traversing', 98, now),
      'PBZ_INVALID_EDIT'
    )
    expect(infos.Item_Traversing).toEqual(before)
  })

  it('rejects an invalid injected time without partially changing an existing item', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    const before = structuredClone(infos.Weapon_Material_02)

    expectModuleError(
      () => addInventoryItem(model, editable.name, 'Weapon_Material_02', 1, new Date(Number.NaN)),
      'PBZ_INVALID_EDIT'
    )
    expect(infos.Weapon_Material_02).toEqual(before)
    expect(editable.dirty).toBe(false)
  })

  it('fails closed for missing hosts, unknown ids, malformed rows, and invalid additions', () => {
    const withoutInventory = slot('AutoSave7', { Inventory: undefined })
    delete withoutInventory.document.Inventory
    const withoutInfos = slot('AutoSave8', { Inventory: {} })
    const malformed = slot('AutoSave9')
    const malformedInfos = (
      malformed.document.Inventory as Record<string, Record<string, unknown>>
    ).InventoryInfos
    malformedInfos.Weapon_Material_03 = { CurrentAmount: 1 }
    malformedInfos.Weapon_Material_05 = undefined as unknown as Record<string, unknown>

    for (const [editable, id, amount] of [
      [withoutInventory, 'Weapon_Material_03', 1],
      [withoutInfos, 'Weapon_Material_03', 1],
      [malformed, 'Weapon_Material_03', 1],
      [malformed, 'Weapon_Material_05', 1],
      [malformed, 'Item_Piece_Forbidden', 1],
      [malformed, 'Weapon_Material_04', 0],
      [malformed, 'Weapon_Material_04', 10_000]
    ] as const) {
      const model = createSaveModel([editable])
      expectModuleError(
        () => addInventoryItem(model, editable.name, id, amount),
        'PBZ_INVALID_EDIT'
      )
      expect(editable.dirty).toBe(false)
    }
  })

  it('falls back to the highest valid acquired cycle and persists after reparse', () => {
    const editable = slot()
    delete editable.document.PBZGameSystem
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    ;(infos.Weapon_Material_01 as Record<string, unknown>).AcquiredCycle = 3
    ;(infos.Weapon_Material_02 as Record<string, unknown>).AcquiredCycle = 5
    const model = createSaveModel([editable])

    addInventoryItem(
      model,
      editable.name,
      'Weapon_Material_03',
      4,
      new Date(2026, 9, 30, 18, 20, 30)
    )
    const serialized = serializeDirtySlots(model).get(editable.name)!
    const reparsed = parseEditableSlot(editable.name, serialized)

    expect(
      (
        (reparsed.document.Inventory as Record<string, Record<string, unknown>>)
          .InventoryInfos.Weapon_Material_03 as Record<string, unknown>
      ).AcquiredCycle
    ).toBe(5)
  })

  it('removes a catalog inventory record entirely and dirties the slot', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos

    removeInventoryItem(model, editable.name, 'Item_Traversing')
    expect(infos).not.toHaveProperty('Item_Traversing')
    expect(projectInventory(editable, 'consumable')).toEqual([])
    expect(editable.dirty).toBe(true)

    expectModuleError(
      () => removeInventoryItem(model, editable.name, 'Item_Traversing'),
      'PBZ_INVALID_EDIT'
    )
    expectModuleError(
      () => removeInventoryItem(model, editable.name, 'Quest_Item'),
      'PBZ_INVALID_EDIT'
    )
  })

  it('adds and projects threshold growth items from the catalog', () => {
    const editable = slot()
    const model = createSaveModel([editable])
    const now = new Date(2026, 9, 30, 18, 20, 30)

    addInventoryItem(model, editable.name, 'Item_Piece_001', 4, now)
    expect(
      (editable.document.Inventory as Record<string, Record<string, unknown>>)
        .InventoryInfos.Item_Piece_001
    ).toEqual({
      CurrentAmount: 4,
      MaxAmount: 9999,
      FirstAddTime: '2026.10.30-18.20.30',
      DirtyTime: '2026.10.30-18.20.30',
      AcquiredCycle: 2
    })
    expect(projectInventory(editable, 'consumable').some(({ id }) => id === 'Item_Piece_001')).toBe(
      true
    )
  })

  it('refuses record creation when no current or existing cycle can be proven', () => {
    const editable = slot()
    delete editable.document.PBZGameSystem
    const infos = (editable.document.Inventory as Record<string, Record<string, unknown>>)
      .InventoryInfos
    for (const value of Object.values(infos)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        delete (value as Record<string, unknown>).AcquiredCycle
      }
    }
    const model = createSaveModel([editable])

    expectModuleError(
      () => addInventoryItem(model, editable.name, 'Weapon_Material_03', 1),
      'PBZ_INVALID_EDIT'
    )
    expect(infos).not.toHaveProperty('Weapon_Material_03')
    expect(editable.dirty).toBe(false)
  })

  it('supports an empty model and reports duplicate slots without crashing', () => {
    const empty = createSaveModel([])
    expect(empty).toEqual({ slots: [], selectedSlotName: null, advanced: null })
    expect(getSelectedSlot(empty)).toBeNull()
    expect(validateSaveModel(empty)).toEqual([])
    expect(serializeDirtySlots(empty).size).toBe(0)
  })

  it('projects DiedTimes and writes without dropping PBZDeathMeta extras', () => {
    const editable = slot('AutoSave0', {
      PBZDeathMeta: { _v: 1, DiedTimes: 57, note: 'keep-me' }
    })
    expect(projectDeathMeta(editable)).toEqual({ diedTimes: 57 })

    const model = createSaveModel([editable])
    setDiedTimes(model, editable.name, 3)
    expect(editable.document.PBZDeathMeta).toEqual({ _v: 1, DiedTimes: 3, note: 'keep-me' })
    expect(editable.dirty).toBe(true)
    expect(projectDeathMeta(editable)).toEqual({ diedTimes: 3 })
  })

  it('rejects invalid DiedTimes edits and reports NaN when meta is missing', () => {
    const missing = slot()
    expect(Number.isNaN(projectDeathMeta(missing).diedTimes)).toBe(true)

    const editable = slot('ManualSave1', {
      PBZDeathMeta: { _v: 1, DiedTimes: 1 }
    })
    const model = createSaveModel([editable])
    for (const value of [-1, 1.5, 100_000_000, Number.NaN]) {
      expectModuleError(() => setDiedTimes(model, editable.name, value), 'PBZ_INVALID_EDIT')
    }
    expect(editable.dirty).toBe(false)
  })

  it('projects boss death counts as AttemptCount minus KillCount', () => {
    const editable = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          ClassPath: '/x/BP_Monster_PengMeng_Axe_C',
          Records: {
            '0_2': { AttemptCount: 16, KillCount: 1, BestTimeMs: 204362, extra: true }
          }
        },
        BP_Monster_MoTian_LongZhu_01: {
          ClassPath: '/x/BP_Monster_MoTian_LongZhu_01_C',
          Records: {
            '0_2': { AttemptCount: 15 }
          }
        },
        BP_Monster_Broken: {
          Records: { '0_2': { AttemptCount: 'nope' } }
        }
      }
    })

    expect(projectBossRecords(editable)).toEqual([
      {
        bossId: 'BP_Monster_MoTian_LongZhu_01',
        difficultyKey: '0_2',
        deathCount: 15,
        killCount: 0,
        defeated: false,
        bestTimeMs: null
      },
      {
        bossId: 'BP_Monster_PengMeng_Axe',
        difficultyKey: '0_2',
        deathCount: 15,
        killCount: 1,
        defeated: true,
        bestTimeMs: 204362
      }
    ])
    expect(getBossDisplayName('BP_Monster_PengMeng_Axe', 'zh')).toContain('彭猛')
  })

  it('sets boss death counts by rewriting AttemptCount only', () => {
    const editable = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          ClassPath: '/x/C',
          Records: {
            '0_2': { AttemptCount: 16, KillCount: 1, BestTimeMs: 10, extra: true }
          }
        },
        BP_Monster_MoTian_LongZhu_01: {
          ClassPath: '/x/C',
          Records: {
            '0_2': { AttemptCount: 15 }
          }
        }
      }
    })
    const model = createSaveModel([editable])
    const records = editable.document.BossRecord as Record<
      string,
      { Records: Record<string, Record<string, unknown>> }
    >

    setBossDeathCount(model, editable.name, 'BP_Monster_PengMeng_Axe', '0_2', 0)
    expect(records.BP_Monster_PengMeng_Axe.Records).toEqual({
      '0_2': { AttemptCount: 1, KillCount: 1, BestTimeMs: 10, extra: true }
    })

    setBossDeathCount(model, editable.name, 'BP_Monster_MoTian_LongZhu_01', '0_2', 2)
    expect(records.BP_Monster_MoTian_LongZhu_01.Records).toEqual({
      '0_2': { AttemptCount: 2 }
    })
    expect(editable.dirty).toBe(true)

    expectModuleError(
      () => setBossDeathCount(model, editable.name, 'BP_Monster_Missing', '0_2', 1),
      'PBZ_INVALID_EDIT'
    )
  })

  it('moves a boss Records entry to another difficulty key', () => {
    const editable = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          ClassPath: '/x/C',
          Records: {
            '0_2': { AttemptCount: 16, KillCount: 1, BestTimeMs: 10, extra: true }
          }
        }
      }
    })
    const model = createSaveModel([editable])
    setBossDifficultyKey(model, 'AutoSave0', 'BP_Monster_PengMeng_Axe', '0_2', '0_3')
    const records = (editable.document.BossRecord as any).BP_Monster_PengMeng_Axe.Records
    expect(records['0_2']).toBeUndefined()
    expect(records['0_3']).toEqual({
      AttemptCount: 16,
      KillCount: 1,
      BestTimeMs: 10,
      extra: true
    })
    expect(editable.dirty).toBe(true)
  })

  it('no-ops when fromKey === toKey', () => {
    const editable = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          Records: { '0_2': { AttemptCount: 1, KillCount: 1 } }
        }
      }
    })
    const model = createSaveModel([editable])
    setBossDifficultyKey(model, 'AutoSave0', 'BP_Monster_PengMeng_Axe', '0_2', '0_2')
    expect(editable.dirty).toBe(false)
  })

  it('refuses unknown toKey, missing fromKey, and conflicts with dedicated codes', () => {
    const editable = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          Records: {
            '0_2': { AttemptCount: 1, KillCount: 1 },
            '0_3': { AttemptCount: 2, KillCount: 1 }
          }
        }
      }
    })
    const model = createSaveModel([editable])

    expect(() =>
      setBossDifficultyKey(model, 'AutoSave0', 'BP_Monster_PengMeng_Axe', '0_2', '9_9')
    ).toThrow(ModuleError)
    try {
      setBossDifficultyKey(model, 'AutoSave0', 'BP_Monster_PengMeng_Axe', '0_2', '9_9')
    } catch (e) {
      expect((e as ModuleError).code).toBe('PBZ_BOSS_DIFFICULTY_UNKNOWN')
    }

    try {
      setBossDifficultyKey(model, 'AutoSave0', 'BP_Monster_PengMeng_Axe', '0_1', '0_2')
    } catch (e) {
      expect((e as ModuleError).code).toBe('PBZ_BOSS_DIFFICULTY_MISSING')
    }

    try {
      setBossDifficultyKey(model, 'AutoSave0', 'BP_Monster_PengMeng_Axe', '0_2', '0_3')
    } catch (e) {
      expect((e as ModuleError).code).toBe('PBZ_BOSS_DIFFICULTY_CONFLICT')
    }
  })

  it('sets boss best time from seconds into BestTimeMs without touching kill fields', () => {
    const editable = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          Records: {
            '0_2': { AttemptCount: 16, KillCount: 1, BestTimeMs: 204362, extra: true }
          }
        },
        BP_Monster_MoTian_LongZhu_01: {
          Records: { '0_2': { AttemptCount: 15 } }
        }
      }
    })
    const model = createSaveModel([editable])
    setBossBestTimeSeconds(model, editable.name, 'BP_Monster_PengMeng_Axe', '0_2', 168)
    const axe = (editable.document.BossRecord as any).BP_Monster_PengMeng_Axe.Records['0_2']
    expect(axe).toEqual({
      AttemptCount: 16,
      KillCount: 1,
      BestTimeMs: 168_000,
      extra: true
    })
    expectModuleError(
      () => setBossBestTimeSeconds(model, editable.name, 'BP_Monster_MoTian_LongZhu_01', '0_2', 10),
      'PBZ_INVALID_EDIT'
    )
  })

  it('projects cycle display as max(CycleCount, CycleRecords)+1', () => {
    const fresh = slot('ManualSave1', {
      PBZGameSystem: {
        CycleCount: 0,
        HasGameTime: 10,
        CurrentCycleGameTime: 10,
        CycleRecords: {}
      }
    })
    expect(projectProgress(fresh)).toMatchObject({
      cycleCount: 0,
      cycleDisplay: 1,
      cycleRecordCount: 0,
      cycleEditable: true
    })

    const afterClear = slot('AutoSave0', {
      PBZGameSystem: {
        CycleCount: 0,
        HasGameTime: 100,
        CurrentCycleGameTime: 100,
        CycleRecords: { '0': { Ending: 3 } },
        keep: true
      }
    })
    expect(projectProgress(afterClear)).toMatchObject({
      cycleCount: 0,
      cycleDisplay: 2,
      gameTimeSeconds: 100,
      cycleEditable: true,
      gameTimeEditable: true,
      cycleRecordCount: 1,
      timesMismatch: false,
      hasGameSystem: true
    })

    const model = createSaveModel([afterClear])
    setCycleDisplay(model, afterClear.name, 3)
    expect((afterClear.document.PBZGameSystem as Record<string, unknown>).CycleCount).toBe(2)
    expect((afterClear.document.PBZGameSystem as Record<string, unknown>).keep).toBe(true)
    expect((afterClear.document.PBZGameSystem as Record<string, unknown>).CycleRecords).toEqual({
      '0': { Ending: 3 }
    })
    // Cannot set display below completed CycleRecords floor (1 record → min week 2).
    expectModuleError(() => setCycleDisplay(model, afterClear.name, 1), 'PBZ_INVALID_EDIT')
    // Same as current display / no-op write of CycleCount=1 is allowed (week 2).
    setCycleDisplay(model, afterClear.name, 2)
    expect((afterClear.document.PBZGameSystem as Record<string, unknown>).CycleCount).toBe(1)
  })

  it('edits HasGameTime and CurrentCycleGameTime independently', () => {
    const editable = slot('ManualSave1', {
      PBZGameSystem: {
        CycleCount: 1,
        HasGameTime: 50,
        CurrentCycleGameTime: 60
      }
    })
    expect(projectProgress(editable).timesMismatch).toBe(true)
    expect(projectProgress(editable).hasGameTime).toBe(50)
    expect(projectProgress(editable).currentCycleGameTime).toBe(60)
    const model = createSaveModel([editable])
    setGameTimeSeconds(model, editable.name, 'HasGameTime', 3661)
    expect(editable.document.PBZGameSystem).toMatchObject({
      HasGameTime: 3661,
      CurrentCycleGameTime: 60
    })
    setGameTimeSeconds(model, editable.name, 'CurrentCycleGameTime', 120)
    expect(editable.document.PBZGameSystem).toMatchObject({
      HasGameTime: 3661,
      CurrentCycleGameTime: 120
    })
  })

  it('writes game time onto slots whose document matched before the edit', () => {
    const time = {
      PBZGameSystem: { CycleCount: 1, HasGameTime: 50, CurrentCycleGameTime: 60 }
    }
    const source = slot('AutoSave0', time)
    const mirror = slot('AutoSave1', time)
    const other = slot('ManualSave1', {
      PBZGameSystem: { CycleCount: 1, HasGameTime: 10, CurrentCycleGameTime: 10 }
    })
    const model = createSaveModel([source, mirror, other])
    setGameTimeSeconds(model, 'AutoSave0', 'CurrentCycleGameTime', 3661)
    expect(source.document.PBZGameSystem).toMatchObject({
      HasGameTime: 50,
      CurrentCycleGameTime: 3661
    })
    expect(mirror.document.PBZGameSystem).toMatchObject({
      HasGameTime: 50,
      CurrentCycleGameTime: 3661
    })
    expect(mirror.dirty).toBe(true)
    expect(other.document.PBZGameSystem).toMatchObject({
      HasGameTime: 10,
      CurrentCycleGameTime: 10
    })
    expect(other.dirty).toBe(false)
  })

  it('rejects out-of-range cycle/time and disables when fields missing', () => {
    const missingTime = slot('AutoSave0', { PBZGameSystem: { CycleCount: 0, HasGameTime: 1 } })
    expect(projectProgress(missingTime).hasGameTimeEditable).toBe(true)
    expect(projectProgress(missingTime).currentCycleGameTimeEditable).toBe(false)
    expect(projectProgress(missingTime).gameTimeEditable).toBe(true)
    const model = createSaveModel([missingTime])
    setGameTimeSeconds(model, missingTime.name, 'HasGameTime', 2)
    expect((missingTime.document.PBZGameSystem as Record<string, unknown>).HasGameTime).toBe(2)
    expectModuleError(
      () => setGameTimeSeconds(model, missingTime.name, 'CurrentCycleGameTime', 1),
      'PBZ_INVALID_EDIT'
    )
    expectModuleError(() => setCycleDisplay(model, missingTime.name, 0), 'PBZ_INVALID_EDIT')
    expectModuleError(() => setCycleDisplay(model, missingTime.name, 101), 'PBZ_INVALID_EDIT')
  })

  it('validateSaveModel reports invalid cycle count and game time fields', () => {
    const badCycle = slot('AutoSave0', { PBZGameSystem: { CycleCount: -1 } })
    expect(validateSaveModel(createSaveModel([badCycle]))).toContainEqual({
      code: 'PBZ_INVALID_CYCLE_COUNT',
      args: ['AutoSave0']
    })

    const badTime = slot('ManualSave1', {
      PBZGameSystem: {
        CycleCount: 0,
        HasGameTime: 9_999_999,
        CurrentCycleGameTime: 9_999_999
      }
    })
    expect(validateSaveModel(createSaveModel([badTime]))).toContainEqual({
      code: 'PBZ_INVALID_GAME_TIME',
      args: ['ManualSave1']
    })
  })

  it('validateSaveModel reports invalid boss BestTimeMs on existing records', () => {
    const badBest = slot('AutoSave0', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          Records: {
            '0_2': { AttemptCount: 16, KillCount: 1, BestTimeMs: -1 }
          }
        }
      }
    })
    expect(validateSaveModel(createSaveModel([badBest]))).toContainEqual({
      code: 'PBZ_INVALID_BOSS_BEST_TIME',
      args: ['AutoSave0', 'BP_Monster_PengMeng_Axe.0_2']
    })

    const fractionalBest = slot('ManualSave1', {
      BossRecord: {
        BP_Monster_PengMeng_Axe: {
          Records: {
            '0_2': { AttemptCount: 1, BestTimeMs: 100.5 }
          }
        }
      }
    })
    expect(validateSaveModel(createSaveModel([fractionalBest]))).toContainEqual({
      code: 'PBZ_INVALID_BOSS_BEST_TIME',
      args: ['ManualSave1', 'BP_Monster_PengMeng_Axe.0_2']
    })
  })
})
