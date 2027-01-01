import type { ValidationIssue } from '@sdk/types'
import { ModuleError } from '@sdk/error'
import { catalogBySlot, catalogSubs, gemRule } from '../catalog/rules'

/** Shapes the editor offers. Enum values match GemSlotType in this build. */
export const SHAPES = [
  { id: 1, labelKey: 'lc2.shapes.triangle' },
  { id: 2, labelKey: 'lc2.shapes.square' },
  { id: 3, labelKey: 'lc2.shapes.circle' },
  { id: 4, labelKey: 'lc2.shapes.hexagon' }
] as const

/**
 * Level the game keeps. `LC2.Gem`'s static constructor stores
 * `s_MaxLevel = 5` and `s_MaxLevel_Special = 1` (hexagons).
 * A stone already outside the cap is left alone until the user changes it.
 */
export function levelCap(slotType: number): number {
  return slotType === 4 ? 1 : 5
}

/**
 * Played cap. `GemSkillSheetAsset.skillMaxLevel` still lists 10 / 15 / 20,
 * and the game rewrites those back down to {@link levelCap}.
 */
export function affixCap(id: string, slotType: number): number {
  const played = levelCap(slotType)
  const sheet = gemRule(id)?.max
  return sheet === undefined ? played : Math.min(sheet, played)
}

/** Hexagons are absent from GemSubSkillDropSheetAsset, and the game drops a sub on them. */
export function allowsSub(slotType: number): boolean {
  return slotType !== 4
}

export interface GemStone {
  hashId: number
  slotType: number
  originalSlotType: number
  mainId: string
  originalMainId: string
  mainLevel: number
  originalMainLevel: number
  subId: string | null
  originalSubId: string | null
  subLevel: number | null
  originalSubLevel: number | null
  raw: string
  removed: boolean
  added: boolean
}

export interface Lc2State {
  slotId: string
  relativePath: string
  mirrors: string[]
  originalBytes: Uint8Array
  plaintext: string
  newline: string
  listKind: 'array' | 'null' | 'missing'
  listStart: number
  listEnd: number
  arrayPrefix: string
  arraySuffix: string
  gems: GemStone[]
  legalMain: Record<number, string[]>
  legalSub: Record<number, string[]>
  dirty: boolean
}

export interface GemPatch {
  slotType?: number
  mainId?: string
  mainLevel?: number
  subId?: string | null
  subLevel?: number | null
}

interface PowerJson {
  mSkillLevel: number
  mPowerType: string
  SkillLevel: number
}

interface GemJson {
  mHashID: number
  slotType: number
  MainPowerData: PowerJson
  SubPowerData: PowerJson | null
}

export interface SlotHeader {
  title: string
}

function matchBracket(text: string, open: number, openCh: string, closeCh: string): number {
  let depth = 0
  let inStr = false
  let esc = false
  for (let i = open; i < text.length; i++) {
    const c = text[i]!
    if (inStr) {
      if (esc) esc = false
      else if (c === '\\') esc = true
      else if (c === '"') inStr = false
      continue
    }
    if (c === '"') inStr = true
    else if (c === openCh) depth++
    else if (c === closeCh) {
      depth--
      if (depth === 0) return i + 1
    }
  }
  return -1
}

function splitObjects(body: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < body.length) {
    if (body[i] !== '{') {
      i++
      continue
    }
    const end = matchBracket(body, i, '{', '}')
    if (end < 0) break
    out.push(body.slice(i, end))
    i = end
  }
  return out
}

function findGemList(text: string): { kind: 'array' | 'null' | 'missing'; start: number; end: number } {
  const mgr = text.indexOf('"mInscriptionMgrSaveData"')
  if (mgr < 0) return { kind: 'missing', start: 0, end: 0 }
  const key = text.indexOf('"mInscriptionGemList"', mgr)
  if (key < 0) return { kind: 'missing', start: 0, end: 0 }
  let i = text.indexOf(':', key) + 1
  while (i < text.length && (text[i] === ' ' || text[i] === '\t' || text[i] === '\r' || text[i] === '\n')) i++
  if (text.startsWith('null', i)) return { kind: 'null', start: i, end: i + 4 }
  if (text[i] !== '[') return { kind: 'missing', start: 0, end: 0 }
  const end = matchBracket(text, i, '[', ']')
  if (end < 0) throw new ModuleError('PARSE_FAILED', ['gem list'])
  return { kind: 'array', start: i, end }
}

function pushId(map: Record<number, string[]>, slot: number, id: string | null): void {
  if (!id) return
  const list = map[slot] ?? (map[slot] = [])
  if (!list.includes(id)) list.push(id)
}

function copyCatalog(): Record<number, string[]> {
  const source = catalogBySlot()
  const copy: Record<number, string[]> = {}
  for (const [slot, ids] of Object.entries(source)) copy[Number(slot)] = [...ids]
  return copy
}

function copySubCatalog(): Record<number, string[]> {
  const ids = catalogSubs()
  return { 1: [...ids], 2: [...ids], 3: [...ids] }
}

function readGem(raw: string): GemStone {
  const obj = JSON.parse(raw) as GemJson
  const subId = obj.SubPowerData?.mPowerType ? obj.SubPowerData.mPowerType : null
  const subLevel = subId ? obj.SubPowerData!.mSkillLevel : null
  return {
    hashId: obj.mHashID,
    slotType: obj.slotType,
    originalSlotType: obj.slotType,
    mainId: obj.MainPowerData.mPowerType,
    originalMainId: obj.MainPowerData.mPowerType,
    mainLevel: obj.MainPowerData.mSkillLevel,
    originalMainLevel: obj.MainPowerData.mSkillLevel,
    subId,
    originalSubId: subId,
    subLevel,
    originalSubLevel: subLevel,
    raw,
    removed: false,
    added: false
  }
}

export function readHeader(plaintext: string): SlotHeader {
  const doc = JSON.parse(plaintext) as Record<string, unknown>
  const name = typeof doc.mCharName === 'string' ? doc.mCharName.trim() : ''
  const mgr = doc.mInscriptionMgrSaveData
  const list =
    mgr && typeof mgr === 'object'
      ? (mgr as { mInscriptionGemList?: unknown }).mInscriptionGemList
      : null
  const count = Array.isArray(list) ? list.length : 0
  return { title: name ? `${name} · ${count}` : String(count) }
}

export function readDocument(plaintext: string): Pick<
  Lc2State,
  | 'newline'
  | 'listKind'
  | 'listStart'
  | 'listEnd'
  | 'arrayPrefix'
  | 'arraySuffix'
  | 'gems'
  | 'legalMain'
  | 'legalSub'
> {
  let doc: Record<string, unknown>
  try {
    doc = JSON.parse(plaintext) as Record<string, unknown>
  } catch {
    throw new ModuleError('PARSE_FAILED', ['json'])
  }
  const span = findGemList(plaintext)
  const legalMain = copyCatalog()
  const legalSub = copySubCatalog()
  let gems: GemStone[] = []
  let arrayPrefix = ''
  let arraySuffix = ''
  if (span.kind === 'array') {
    const body = plaintext.slice(span.start + 1, span.end - 1)
    const slices = splitObjects(body)
    const mgr = doc.mInscriptionMgrSaveData
    const listed =
      mgr && typeof mgr === 'object'
        ? (mgr as { mInscriptionGemList?: unknown }).mInscriptionGemList
        : null
    if (!Array.isArray(listed) || listed.length !== slices.length) {
      throw new ModuleError('PARSE_FAILED', ['gem count'])
    }
    gems = slices.map(readGem)
    const first = body.indexOf('{')
    const last = body.lastIndexOf('}')
    arrayPrefix = first >= 0 ? body.slice(0, first) : ''
    arraySuffix = last >= 0 ? body.slice(last + 1) : ''
    for (const gem of gems) {
      if (!gemRule(gem.mainId)) pushId(legalMain, gem.slotType, gem.mainId)
      if (gem.subId && allowsSub(gem.slotType) && !gemRule(gem.subId)) {
        pushId(legalSub, 1, gem.subId)
        pushId(legalSub, 2, gem.subId)
        pushId(legalSub, 3, gem.subId)
      }
    }
  }
  return {
    newline: plaintext.includes('\r\n') ? '\r\n' : '\n',
    listKind: span.kind,
    listStart: span.start,
    listEnd: span.end,
    arrayPrefix,
    arraySuffix,
    gems,
    legalMain,
    legalSub
  }
}

function patchSection(section: string, id: string, level: number): string {
  return section
    .replace(/"mSkillLevel":\s*-?\d+/, `"mSkillLevel": ${level}`)
    .replace(/"mPowerType":\s*"[^"]*"/, `"mPowerType": "${id}"`)
    .replace(/"SkillLevel":\s*-?\d+/, `"SkillLevel": ${level}`)
}

function subObject(id: string, level: number, nl: string): string {
  return (
    '{' +
    nl +
    '          "mSkillLevel": ' +
    level +
    ',' +
    nl +
    '          "mPowerType": "' +
    id +
    '",' +
    nl +
    '          "SkillLevel": ' +
    level +
    nl +
    '        }'
  )
}

function replaceSubValue(tail: string, value: string): string {
  const key = '"SubPowerData":'
  const at = tail.indexOf(key)
  if (at < 0) return tail
  let i = at + key.length
  while (tail[i] === ' ' || tail[i] === '\t') i++
  let end = i
  if (tail.startsWith('null', i)) end = i + 4
  else if (tail[i] === '{') {
    const close = matchBracket(tail, i, '{', '}')
    if (close < 0) return tail
    end = close
  }
  return tail.slice(0, i) + value + tail.slice(end)
}

export function materialize(gem: GemStone, newline: string): string {
  const parsed = JSON.parse(gem.raw) as GemJson
  let raw = gem.raw
  if (parsed.slotType !== gem.slotType) {
    raw = raw.replace(/"slotType":\s*-?\d+/, `"slotType": ${gem.slotType}`)
  }
  const mainAt = raw.indexOf('"MainPowerData":')
  const subAt = raw.indexOf('"SubPowerData":')
  if (mainAt < 0 || subAt < 0 || subAt < mainAt) return raw
  const mainPower = parsed.MainPowerData
  const mainDiff =
    mainPower.mPowerType !== gem.mainId ||
    mainPower.mSkillLevel !== gem.mainLevel ||
    mainPower.SkillLevel !== gem.mainLevel
  let main = raw.slice(mainAt, subAt)
  if (mainDiff) main = patchSection(main, gem.mainId, gem.mainLevel)
  let tail = raw.slice(subAt)
  const currentSub = parsed.SubPowerData?.mPowerType ? parsed.SubPowerData : null
  if (gem.subId === null) {
    if (currentSub) tail = replaceSubValue(tail, 'null')
  } else {
    const level = gem.subLevel ?? 1
    const same =
      currentSub !== null &&
      currentSub.mPowerType === gem.subId &&
      currentSub.mSkillLevel === level &&
      currentSub.SkillLevel === level
    if (!same) {
      tail = currentSub
        ? patchSection(tail, gem.subId, level)
        : replaceSubValue(tail, subObject(gem.subId, level, newline))
    }
  }
  return raw.slice(0, mainAt) + main + tail
}

export function updateGem(state: Lc2State, index: number, patch: GemPatch): void {
  const gem = state.gems[index]
  if (!gem || gem.removed) return
  const prevRaw = gem.raw
  const prev = {
    slotType: gem.slotType,
    mainId: gem.mainId,
    mainLevel: gem.mainLevel,
    subId: gem.subId,
    subLevel: gem.subLevel
  }
  if (patch.slotType !== undefined) gem.slotType = patch.slotType
  if (patch.mainId !== undefined) gem.mainId = patch.mainId
  if (patch.mainLevel !== undefined) gem.mainLevel = patch.mainLevel
  if (patch.subId !== undefined) {
    gem.subId = patch.subId
    if (patch.subId === null) gem.subLevel = null
  }
  if (patch.subLevel !== undefined && gem.subId) gem.subLevel = patch.subLevel
  if (
    gem.slotType === prev.slotType &&
    gem.mainId === prev.mainId &&
    gem.mainLevel === prev.mainLevel &&
    gem.subId === prev.subId &&
    gem.subLevel === prev.subLevel
  ) {
    return
  }
  const nextRaw = materialize(gem, state.newline)
  if (nextRaw === prevRaw) {
    gem.slotType = prev.slotType
    gem.mainId = prev.mainId
    gem.mainLevel = prev.mainLevel
    gem.subId = prev.subId
    gem.subLevel = prev.subLevel
    return
  }
  gem.raw = nextRaw
  state.dirty = true
}

function usedHashes(state: Lc2State): Set<number> {
  const used = new Set<number>()
  for (const gem of state.gems) used.add(gem.hashId)
  for (const match of state.plaintext.matchAll(/"(?:mHashID|mGemHashID)":\s*(-?\d+)/g)) {
    used.add(Number(match[1]))
  }
  for (const match of state.plaintext.matchAll(/"mAllEquipGemHashID":\s*\[([\s\S]*?)\]/g)) {
    for (const n of match[1]!.matchAll(/-?\d+/g)) used.add(Number(n[0]))
  }
  return used
}

function allocHash(used: Set<number>): number {
  for (let i = 0; i < 1000; i++) {
    const n = Math.floor(Math.random() * 0x7ffffffe) + 1
    if (!used.has(n)) return n
  }
  throw new ModuleError('LC2_HASH', [0])
}

/** Clone a same-shape stone. Refuses when this save has no sample of that shape. */
export function addGem(state: Lc2State, slotType: number): number {
  if (state.listKind !== 'array') throw new ModuleError('LC2_ADD', [slotType])
  const template = state.gems.find((g) => !g.removed && g.slotType === slotType)
  if (!template) throw new ModuleError('LC2_ADD', [slotType])
  const hash = allocHash(usedHashes(state))
  let raw = template.raw.replace(/"mHashID":\s*-?\d+/, `"mHashID": ${hash}`)
  raw = raw.replace(/"mIsNewGet":\s*(?:true|false)/, '"mIsNewGet": false')
  raw = raw.replace(/"mIsFavorite":\s*(?:true|false)/, '"mIsFavorite": false')
  const gem = readGem(raw)
  gem.added = true
  if (!allowsSub(slotType) && gem.subId) {
    gem.subId = null
    gem.subLevel = null
    gem.originalSubId = null
    gem.originalSubLevel = null
    gem.raw = materialize(gem, state.newline)
  }
  state.gems.push(gem)
  state.dirty = true
  return state.gems.length - 1
}

function levelPatch(gem: GemStone): GemPatch | null {
  const patch: GemPatch = {}
  const mainCap = affixCap(gem.mainId, gem.slotType)
  if (gem.mainLevel !== mainCap) patch.mainLevel = mainCap
  if (gem.subId && allowsSub(gem.slotType)) {
    const subCap = affixCap(gem.subId, gem.slotType)
    if (gem.subLevel !== subCap) patch.subLevel = subCap
  } else if (gem.subId && patch.mainLevel !== undefined) {
    patch.subId = null
  }
  if (patch.mainLevel === undefined && patch.subLevel === undefined && patch.subId === undefined) return null
  return patch
}

/** How many stones are not already at the level the game keeps. */
export function pendingLevelFills(state: Lc2State): number {
  let count = 0
  for (const gem of state.gems) {
    if (!gem.removed && levelPatch(gem)) count++
  }
  return count
}

/** Raise or lower every stone to {@link affixCap}. Hexagons stay at 1. Returns how many changed. */
export function maxGemLevels(state: Lc2State): number {
  let changed = 0
  state.gems.forEach((gem, index) => {
    if (gem.removed) return
    const patch = levelPatch(gem)
    if (!patch) return
    const prev = gem.raw
    updateGem(state, index, patch)
    if (gem.raw !== prev) changed++
  })
  return changed
}

export function removeGem(state: Lc2State, index: number): void {
  const gem = state.gems[index]
  if (!gem || gem.removed) return
  gem.removed = true
  state.dirty = true
}

function clearHash(text: string, hash: number): string {
  if (!Number.isInteger(hash) || hash === 0) return text
  const token = String(hash)
  text = text.replace(new RegExp(`("mGemHashID":\\s*)${token}(?!\\d)`, 'g'), '$10')
  return text.replace(/"mAllEquipGemHashID":\s*\[[\s\S]*?\]/g, (block) =>
    block.replace(new RegExp(`(^|[,\\s\\[])${token}(?=\\s*[,\\]])`, 'g'), '$10')
  )
}

const TICKS_PER_SECOND = 10_000_000n

/** The game keeps the newer of local and Steam cloud by this clock. One second per save. */
export function advanceSaveTimestamp(text: string): string {
  const match = /"mSaveTimeStamp":\s*(-?\d+)/.exec(text)
  if (!match || match.index === undefined) return text
  const next = (BigInt(match[1]!) + TICKS_PER_SECOND).toString()
  const full = match[0]
  const updated = full.replace(/-?\d+$/, next)
  return text.slice(0, match.index) + updated + text.slice(match.index + full.length)
}

/** Splice gem objects back into the original JSON text. Equip refs are cleared on delete or shape change. */
export function rebuildPlaintext(state: Lc2State): string {
  let text = state.plaintext
  if (state.listKind === 'array') {
    const alive = state.gems.filter((g) => !g.removed)
    const body =
      alive.length === 0
        ? state.newline + '    '
        : state.arrayPrefix + alive.map((g) => g.raw).join(',' + state.arrayPrefix) + state.arraySuffix
    text = text.slice(0, state.listStart) + '[' + body + ']' + text.slice(state.listEnd)
  }
  for (const gem of state.gems) {
    if (gem.added) continue
    if (gem.removed || gem.slotType !== gem.originalSlotType) text = clearHash(text, gem.hashId)
  }
  return text
}

export function accepts(
  state: Lc2State,
  slotType: number,
  mainId: string,
  subId: string | null
): boolean {
  if (!(state.legalMain[slotType] ?? []).includes(mainId)) return false
  if (subId && !allowsSub(slotType)) return false
  if (subId && !(state.legalSub[slotType] ?? []).includes(subId)) return false
  return true
}

/** Hashes currently sitting in a preset socket. Shape changes and deletes drop out. */
export function equippedHashes(state: Lc2State): Set<number> {
  const equipped = new Set<number>()
  for (const match of state.plaintext.matchAll(/"mGemHashID":\s*(-?\d+)/g)) {
    const n = Number(match[1])
    if (n !== 0) equipped.add(n)
  }
  for (const match of state.plaintext.matchAll(/"mAllEquipGemHashID":\s*\[([\s\S]*?)\]/g)) {
    for (const n of match[1]!.matchAll(/-?\d+/g)) {
      const v = Number(n[0])
      if (v !== 0) equipped.add(v)
    }
  }
  for (const gem of state.gems) {
    if (gem.added) continue
    if (gem.removed || gem.slotType !== gem.originalSlotType) equipped.delete(gem.hashId)
  }
  return equipped
}

function levelIssue(level: number, cap: number, keep: boolean): ValidationIssue | null {
  if (!Number.isInteger(level)) return { code: 'LC2_LEVEL', args: [String(level), cap] }
  if (keep) return null
  if (level < 1 || level > cap) return { code: 'LC2_LEVEL', args: [level, cap] }
  return null
}

export function validateGems(state: Lc2State): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const seen = new Set<number>()
  for (const gem of state.gems) {
    if (gem.removed) continue
    if (!Number.isInteger(gem.hashId) || gem.hashId === 0 || seen.has(gem.hashId)) {
      issues.push({ code: 'LC2_HASH', args: [gem.hashId] })
    }
    seen.add(gem.hashId)
    if (!Number.isInteger(gem.slotType)) {
      issues.push({ code: 'LC2_SHAPE', args: [String(gem.slotType)] })
      continue
    }
    const mainCap = affixCap(gem.mainId, gem.slotType)
    const mainKeep = gem.slotType === gem.originalSlotType && gem.mainLevel === gem.originalMainLevel
    const mainLevel = levelIssue(gem.mainLevel, mainCap, mainKeep)
    if (mainLevel) issues.push(mainLevel)
    const mainKnown = (state.legalMain[gem.slotType] ?? []).includes(gem.mainId)
    const mainKeepId = gem.slotType === gem.originalSlotType && gem.mainId === gem.originalMainId
    if (!gem.mainId || (!mainKnown && !mainKeepId)) {
      issues.push({ code: 'LC2_AFFIX', args: [gem.mainId, gem.slotType] })
    }
    if (gem.subId && !allowsSub(gem.slotType)) {
      const untouched =
        !gem.added &&
        gem.slotType === gem.originalSlotType &&
        gem.mainId === gem.originalMainId &&
        gem.mainLevel === gem.originalMainLevel &&
        gem.subId === gem.originalSubId &&
        gem.subLevel === gem.originalSubLevel
      if (!untouched) issues.push({ code: 'LC2_AFFIX', args: [gem.subId, gem.slotType] })
    }
    if (gem.subId) {
      const subCap = affixCap(gem.subId, gem.slotType)
      const subKeep = gem.slotType === gem.originalSlotType && gem.subLevel === gem.originalSubLevel
      const subLevel = levelIssue(gem.subLevel ?? Number.NaN, subCap, subKeep)
      if (subLevel) issues.push(subLevel)
      const subKnown = (state.legalSub[gem.slotType] ?? []).includes(gem.subId)
      const subKeepId = gem.slotType === gem.originalSlotType && gem.subId === gem.originalSubId
      if (!subKnown && !subKeepId) issues.push({ code: 'LC2_AFFIX', args: [gem.subId, gem.slotType] })
    }
  }
  return issues
}
