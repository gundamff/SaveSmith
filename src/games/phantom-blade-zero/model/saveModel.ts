import { ModuleError } from '../../../sdk/error'
import type { ValidationIssue } from '../../../sdk/types'
import {
  getPbzItem,
  type PbzCatalogItem,
  type PbzItemCategory
} from '../catalog'
import {
  createInventoryRecord,
  formatPbzTime,
  isPbzTime
} from './inventoryRecord'
import { collectBossRecordIssues } from './bossRecords'
import { collectEquipmentIssues } from './equipment'
import { collectProgressIssues } from './progress'
import { isEditableSlotName } from './editableSlotName'

export { isEditableSlotName }

export {
  projectBossRecords,
  projectDeathMeta,
  setBossBestTimeSeconds,
  setBossDeathCount,
  setBossDifficultyKey,
  setDiedTimes,
  type BossRecordView
} from './bossRecords'
export {
  projectProgress,
  setCycleDisplay,
  setGameTimeSeconds,
  type GameTimeField,
  type ProgressView
} from './progress'

const MAX_DUST = 99_999_999
/** Edit / bulk-set ceiling for weapon materials (catalog default). */
const MAX_MATERIAL_AMOUNT = 9999
/**
 * Structural upper bound for existing inventory stacks.
 * Live saves can exceed catalog edit caps (e.g. farm after set-all-9999); those must still validate.
 */
const MAX_INVENTORY_STACK = 99_999_999

export interface PbzInventoryItemView {
  id: string
  category: PbzItemCategory
  currentAmount: number
  maxAmount: number
}

export interface PbzMaterialView {
  id: string
  currentAmount: number
  maxAmount: number
}

export interface PbzEditableSlot {
  name: string
  document: Record<string, unknown>
  dirty: boolean
}

export interface PbzAdvancedState {
  document: Record<string, unknown>
  dirty: boolean
}

export interface PbzSaveModel {
  slots: PbzEditableSlot[]
  selectedSlotName: string | null
  /** Account-wide `__Advanced__` JSON when parseable; null if missing/opaque. */
  advanced: PbzAdvancedState | null
}

export {
  clearCodexDiscovered,
  clearCodexRevealed,
  projectCodex,
  setCodexDiscovered,
  setCodexRevealed,
  unlockAllCodex,
  unlockAllCodexDiscovered,
  unlockAllCodexRevealed,
  type PbzCodexRowView,
  type PbzCodexView
} from './codex'
export {
  clearAllCodexBooks,
  clearAllCodexMemories,
  projectCodexBooks,
  projectCodexMemories,
  setCodexBookOwned,
  setCodexMemoryOwned,
  unlockAllCodexBooks,
  unlockAllCodexMemories,
  type PbzLiteratureRowView,
  type PbzLiteratureView
} from './literature'

interface InventoryRecord {
  record: Record<string, unknown>
  currentAmount: number
  maxAmount: number
}

export function parseEditableSlot(name: string, payload: Uint8Array): PbzEditableSlot {
  if (!isEditableSlotName(name)) {
    throw new ModuleError('PBZ_SLOT_READ_ONLY', [name])
  }

  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(payload)
    const parsed: unknown = JSON.parse(text)
    if (!isPlainObject(parsed) || !hasValidDocumentStructure(parsed)) {
      throw new Error('invalid PBZ document')
    }
    return { name, document: parsed, dirty: false }
  } catch {
    throw new ModuleError('PBZ_INVALID_JSON', [name])
  }
}

export function createSaveModel(
  slots: readonly PbzEditableSlot[],
  advanced: PbzAdvancedState | null = null
): PbzSaveModel {
  return { slots: [...slots], selectedSlotName: null, advanced }
}

export function parseAdvancedSlot(payload: Uint8Array): PbzAdvancedState | null {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(payload)
    const parsed: unknown = JSON.parse(text)
    if (!isPlainObject(parsed)) return null
    return { document: parsed, dirty: false }
  } catch {
    return null
  }
}

export function selectSlot(model: PbzSaveModel, name: string): void {
  if (!isEditableSlotName(name) || !model.slots.some((slot) => slot.name === name)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [name])
  }
  model.selectedSlotName = name
}

export function getSelectedSlot(model: PbzSaveModel): PbzEditableSlot | null {
  if (model.selectedSlotName === null) return null
  return model.slots.find((slot) => slot.name === model.selectedSlotName) ?? null
}

export function projectResources(slot: PbzEditableSlot): {
  dust: number
  materials: PbzMaterialView[]
} {
  const player = getRecord(slot.document, 'Player')
  const dust = player?.Dust
  const materials = projectInventory(slot, 'weapon-material').map(
    ({ id, currentAmount, maxAmount }) => ({ id, currentAmount, maxAmount })
  )

  return {
    dust: typeof dust === 'number' ? dust : Number.NaN,
    materials
  }
}

function isInventoryCategory(category: PbzItemCategory): boolean {
  return (
    category === 'weapon-material' ||
    category === 'consumable' ||
    category === 'snap-soul-material'
  )
}

function usesCatalogMaxAmount(category: PbzItemCategory): boolean {
  return category === 'consumable' || category === 'snap-soul-material'
}

export function projectInventory(
  slot: PbzEditableSlot,
  category: PbzItemCategory
): PbzInventoryItemView[] {
  if (!isInventoryCategory(category)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [category])
  }

  const infos = getInventoryInfos(slot.document)
  if (!infos) return []

  const projected: PbzInventoryItemView[] = []
  for (const id of Object.keys(infos).sort()) {
    const item = getPbzItem(id)
    if (!item || item.category !== category) continue
    const existing = readProjectedInventoryItem(infos, item)
    if (!existing) continue
    projected.push({
      id,
      category,
      currentAmount: existing.currentAmount,
      maxAmount: usesCatalogMaxAmount(category) ? item.maxAmount : existing.maxAmount
    })
  }
  return projected
}

export function setDust(model: PbzSaveModel, slotName: string, value: number): void {
  const slot = requireSlot(model, slotName)
  const player = getRecord(slot.document, 'Player')
  // Live saves can store Dust above the editor cap. Keep that value, and do not
  // allow an edit to climb past both the cap and the number already on the slot.
  if (!player || !isStoredDust(player.Dust)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [slotName])
  }
  const ceiling = Math.max(MAX_DUST, player.Dust)
  if (!isIntegerInRange(value, 0, ceiling)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [slotName])
  }
  if (player.Dust === value) return

  player.Dust = value
  slot.dirty = true
}

export function setMaterialAmount(
  model: PbzSaveModel,
  slotName: string,
  id: string,
  value: number
): void {
  const item = getPbzItem(id)
  if (!item || item.category !== 'weapon-material') {
    throw new ModuleError('PBZ_INVALID_EDIT', [id])
  }
  setInventoryAmount(model, slotName, id, value)
}

export function setAllExistingMaterials(
  model: PbzSaveModel,
  slotName: string,
  value = MAX_MATERIAL_AMOUNT
): void {
  if (!isIntegerInRange(value, 0, MAX_MATERIAL_AMOUNT)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [slotName])
  }

  const slot = requireSlot(model, slotName)
  const materials = projectInventory(slot, 'weapon-material').map(({ id }) =>
    requireEditableInventoryItem(slot, requireCatalogItem(id))
  )
  for (const material of materials) {
    applyInventoryAmount(slot, material, value)
  }
}

export function setInventoryAmount(
  model: PbzSaveModel,
  slotName: string,
  id: string,
  value: number
): void {
  const item = requireCatalogItem(id)
  const slot = requireSlot(model, slotName)
  const existing = requireEditableInventoryItem(slot, item)
  const ceiling = Math.max(item.maxAmount, existing.currentAmount)
  if (!isIntegerInRange(value, 0, ceiling)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [item.id])
  }
  applyInventoryAmount(slot, existing, value)
}

export function addInventoryItem(
  model: PbzSaveModel,
  slotName: string,
  id: string,
  amount: number,
  now = new Date()
): void {
  const item = requireCatalogItem(id)
  requireAmount(item, amount, false)
  try {
    if (!(now instanceof Date)) throw new RangeError('invalid Date')
    formatPbzTime(now)
  } catch {
    throw new ModuleError('PBZ_INVALID_EDIT', [id])
  }
  const slot = requireSlot(model, slotName)
  const infos = requireInventoryInfos(slot)

  if (Object.prototype.hasOwnProperty.call(infos, id)) {
    const existing = readProjectedInventoryItem(infos, item)
    if (!existing) throw new ModuleError('PBZ_INVALID_EDIT', [id])
    const nextAmount = existing.currentAmount + amount
    if (!isIntegerInRange(nextAmount, 0, item.maxAmount)) {
      throw new ModuleError('PBZ_INVALID_EDIT', [id])
    }
    applyInventoryAmount(slot, existing, nextAmount)
    existing.record.DirtyTime = formatPbzTime(now)
    return
  }

  infos[id] = createInventoryRecord(item, amount, now, readAcquiredCycle(slot))
  slot.dirty = true
}

export function removeInventoryItem(
  model: PbzSaveModel,
  slotName: string,
  id: string
): void {
  const item = requireCatalogItem(id)
  const slot = requireSlot(model, slotName)
  const infos = requireInventoryInfos(slot)
  const existing = readProjectedInventoryItem(infos, item)
  if (!existing) throw new ModuleError('PBZ_INVALID_EDIT', [id])
  delete infos[id]
  slot.dirty = true
}

export function serializeDirtySlots(model: PbzSaveModel): ReadonlyMap<string, Uint8Array> {
  healDirtyInventoryStackCeilings(model)
  const issues = validateSaveModel(model)
  if (issues.length > 0) {
    throw new ModuleError('PBZ_INVALID_EDIT', [issues[0]!.code])
  }

  const serialized = new Map<string, Uint8Array>()
  try {
    for (const slot of model.slots) {
      if (slot.dirty) {
        serialized.set(slot.name, new TextEncoder().encode(JSON.stringify(slot.document)))
      }
    }
    if (model.advanced?.dirty) {
      serialized.set(
        '__Advanced__',
        new TextEncoder().encode(JSON.stringify(model.advanced.document))
      )
    }
  } catch {
    throw new ModuleError('PBZ_INVALID_EDIT', ['PBZ_INVALID_JSON'])
  }
  return serialized
}

export function validateSaveModel(model: PbzSaveModel): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const names = new Set<string>()

  for (const slot of model.slots) {
    if (!isEditableSlotName(slot.name)) {
      issues.push({ code: 'PBZ_INVALID_SLOT', args: [slot.name] })
    }
    if (names.has(slot.name)) {
      issues.push({ code: 'PBZ_DUPLICATE_SLOT', args: [slot.name] })
    }
    names.add(slot.name)
    validateDocument(slot, issues)
  }

  if (
    model.selectedSlotName !== null &&
    (!isEditableSlotName(model.selectedSlotName) || !names.has(model.selectedSlotName))
  ) {
    issues.push({ code: 'PBZ_INVALID_SELECTION', args: [model.selectedSlotName] })
  }

  return issues
}

function validateDocument(slot: PbzEditableSlot, issues: ValidationIssue[]): void {
  if (!isPlainObject(slot.document)) {
    issues.push({ code: 'PBZ_INVALID_DOCUMENT', args: [slot.name] })
    return
  }

  const player = getRecord(slot.document, 'Player')
  if (!player) {
    issues.push({ code: 'PBZ_INVALID_PLAYER', args: [slot.name] })
  } else if (!isStoredDust(player.Dust)) {
    issues.push({ code: 'PBZ_INVALID_DUST', args: [slot.name] })
  }

  collectBossRecordIssues(slot, issues)
  collectProgressIssues(slot, issues)
  collectEquipmentIssues(slot, issues)

  const inventoryValue = slot.document.Inventory
  if (inventoryValue === undefined) return
  if (!isPlainObject(inventoryValue)) {
    issues.push({ code: 'PBZ_INVALID_INVENTORY', args: [slot.name] })
    return
  }

  const infosValue = inventoryValue.InventoryInfos
  if (infosValue === undefined) return
  if (!isPlainObject(infosValue)) {
    issues.push({ code: 'PBZ_INVALID_INVENTORY_INFOS', args: [slot.name] })
    return
  }

  for (const [id, value] of Object.entries(infosValue)) {
    const item = getPbzItem(id)
    if (!item) continue
    const code = inventoryRecordIssueCode(value, item)
    if (code) {
      issues.push({ code, args: [slot.name, id] })
    }
  }
}

function hasValidDocumentStructure(document: Record<string, unknown>): boolean {
  const player = getRecord(document, 'Player')
  if (!player || !isStoredDust(player.Dust)) return false

  const inventory = document.Inventory
  if (inventory === undefined) return true
  if (!isPlainObject(inventory)) return false

  const infos = inventory.InventoryInfos
  return infos === undefined || isPlainObject(infos)
}

function requireSlot(model: PbzSaveModel, name: string): PbzEditableSlot {
  if (!isEditableSlotName(name)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [name])
  }
  const slot = model.slots.find((candidate) => candidate.name === name)
  if (!slot) throw new ModuleError('PBZ_INVALID_EDIT', [name])
  return slot
}

function requireCatalogItem(id: string): PbzCatalogItem {
  const item = getPbzItem(id)
  if (!item) throw new ModuleError('PBZ_INVALID_EDIT', [id])
  return item
}

function requireAmount(item: PbzCatalogItem, amount: number, allowZero: boolean): void {
  const minimum = allowZero ? 0 : 1
  if (!isIntegerInRange(amount, minimum, item.maxAmount)) {
    throw new ModuleError('PBZ_INVALID_EDIT', [item.id])
  }
}

function requireEditableInventoryItem(
  slot: PbzEditableSlot,
  item: PbzCatalogItem
): InventoryRecord {
  const infos = getInventoryInfos(slot.document)
  const existing = infos ? readProjectedInventoryItem(infos, item) : null
  if (!existing) throw new ModuleError('PBZ_INVALID_EDIT', [item.id])
  return existing
}

function applyInventoryAmount(
  slot: PbzEditableSlot,
  existing: InventoryRecord,
  value: number
): void {
  if (existing.currentAmount === value) return
  existing.record.CurrentAmount = value
  if (value > existing.maxAmount) existing.record.MaxAmount = value
  slot.dirty = true
}

/** Raise MaxAmount to CurrentAmount on dirty slots before write (live-save inconsistency). */
function healDirtyInventoryStackCeilings(model: PbzSaveModel): void {
  for (const slot of model.slots) {
    if (!slot.dirty) continue
    const infos = getInventoryInfos(slot.document)
    if (!infos) continue
    for (const [id, value] of Object.entries(infos)) {
      const item = getPbzItem(id)
      if (!item || !isPlainObject(value)) continue
      if (
        !isIntegerInRange(value.CurrentAmount, 0, MAX_INVENTORY_STACK) ||
        !isIntegerInRange(value.MaxAmount, 0, Number.MAX_SAFE_INTEGER)
      ) {
        continue
      }
      if (value.MaxAmount < value.CurrentAmount) {
        value.MaxAmount = value.CurrentAmount
      }
    }
  }
}

function readProjectedInventoryItem(
  infos: Record<string, unknown>,
  item: PbzCatalogItem
): InventoryRecord | null {
  const value = infos[item.id]
  if (inventoryRecordIssueCode(value, item) !== null || !isPlainObject(value)) return null
  return {
    record: value,
    currentAmount: value.CurrentAmount as number,
    maxAmount: value.MaxAmount as number
  }
}

function inventoryRecordIssueCode(
  value: unknown,
  item: PbzCatalogItem
): string | null {
  const recordCode = item.category === 'weapon-material'
    ? 'PBZ_INVALID_MATERIAL'
    : 'PBZ_INVALID_INVENTORY_ITEM'
  if (!isPlainObject(value)) return recordCode
  // Accept live stacks above catalog edit caps, and CurrentAmount > MaxAmount
  // (other editors / game state). Reject only corrupt / absurd values.
  // Dirty serialize heals MaxAmount up via healDirtyInventoryStackCeilings.
  if (!isIntegerInRange(value.CurrentAmount, 0, MAX_INVENTORY_STACK)) {
    return item.category === 'weapon-material'
      ? 'PBZ_INVALID_MATERIAL_AMOUNT'
      : 'PBZ_INVALID_INVENTORY_AMOUNT'
  }
  if (!isIntegerInRange(value.MaxAmount, 0, Number.MAX_SAFE_INTEGER)) {
    return item.category === 'weapon-material'
      ? 'PBZ_INVALID_MATERIAL_MAX'
      : 'PBZ_INVALID_INVENTORY_MAX'
  }
  if (
    !isPbzTime(value.FirstAddTime) ||
    !isPbzTime(value.DirtyTime) ||
    !isIntegerInRange(value.AcquiredCycle, 0, Number.MAX_SAFE_INTEGER)
  ) {
    return recordCode
  }
  return null
}

function requireInventoryInfos(slot: PbzEditableSlot): Record<string, unknown> {
  const infos = getInventoryInfos(slot.document)
  if (!infos) throw new ModuleError('PBZ_INVALID_EDIT', [slot.name])
  return infos
}

function readAcquiredCycle(slot: PbzEditableSlot): number {
  const gameSystem = getRecord(slot.document, 'PBZGameSystem')
  if (gameSystem && isIntegerInRange(gameSystem.CycleCount, 0, Number.MAX_SAFE_INTEGER)) {
    return gameSystem.CycleCount
  }

  const infos = requireInventoryInfos(slot)
  const cycles = Object.values(infos).flatMap((value) => {
    if (!isPlainObject(value)) return []
    return isIntegerInRange(value.AcquiredCycle, 0, Number.MAX_SAFE_INTEGER)
      ? [value.AcquiredCycle]
      : []
  })
  if (cycles.length === 0) throw new ModuleError('PBZ_INVALID_EDIT', [slot.name])
  return Math.max(...cycles)
}

function getInventoryInfos(document: Record<string, unknown>): Record<string, unknown> | null {
  const inventory = getRecord(document, 'Inventory')
  return inventory ? getRecord(inventory, 'InventoryInfos') : null
}

function getRecord(
  record: Record<string, unknown>,
  key: string
): Record<string, unknown> | null {
  const value = record[key]
  return isPlainObject(value) ? value : null
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function isSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value)
}

function isStoredDust(value: unknown): value is number {
  return isSafeInteger(value) && value >= 0
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return isSafeInteger(value) && value >= min && value <= max
}
