# Re2 I Rise Alone：好感度 + 图鉴解锁 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 `re2-i-rise-alone` 增加好感度 Tab（槽内 `*Favorability` 可写）与图鉴 Tab（外层 `IsUnLockAllVideo` 开关），并扩展 `sealBag` 支持外层键替换/插入。

**Architecture:** 好感度复用资源 upsert 形态；图鉴写账号级外层键。`sealBag` 增加 `dirtyOuterKeys`：已有键字符串替换，缺键在顶层 `{` 后插入。图鉴手测不过则停发该项并再解包（见设计闸门）。

**Tech Stack:** TypeScript、Vitest、Vue 3 + Element Plus、现有 `GameModule` / `useSessionBindings` / AES 袋。

**Spec:** `docs/design/2026-12-07-re2-i-rise-alone-favorability-codex-design.md`

## Global Constraints

- 模块不碰 `fs` / 不直接 `invoke` Tauri
- 不提交玩家真档；真档 E2E 继续 `RE2IRA_SAVE` 门控
- 文案前缀 `r2ira.`
- 好感：白名单 upsert，整数 `>= 0`；一键拉满默认 `999`
- 图鉴：只写 `IsUnLockAllVideo`（`"True"` / `"False"`）；不灌 `_globalUnLockSaveKeyStr`（除非闸门失败后的后续任务）
- 零编辑（槽与外层皆不脏）→ `serialize` 返回原密文字节
- 不编辑别名好感键（`TSGSNFavorability` 等）

## File map

| Path | Role |
|------|------|
| `src/games/re2-i-rise-alone/model/bag.ts` | `sealBag` + 外层插入/替换 |
| `src/games/re2-i-rise-alone/model/favorability.ts` | 好感白名单读写 |
| `src/games/re2-i-rise-alone/model/codex.ts` | `IsUnLockAllVideo` 读/写 |
| `src/games/re2-i-rise-alone/parse.ts` | state / setters / serialize / validate |
| `src/games/re2-i-rise-alone/views/FavorabilityTab.vue` | 好感 UI |
| `src/games/re2-i-rise-alone/views/CodexTab.vue` | 图鉴 UI |
| `src/games/re2-i-rise-alone/views/index.ts` | 登记 Tab |
| `src/host/i18n/{zh,en}.ts` | 文案 |
| `tests/re2-i-rise-alone/*` | 单测 |
| `docs/games/re2-i-rise-alone*.md`、`CHANGELOG*`、`HANDTEST.md` | 文档 |

---

### Task 1: `sealBag` 支持 `dirtyOuterKeys`（替换 + 缺键插入）

**Files:**
- Modify: `src/games/re2-i-rise-alone/model/bag.ts`
- Test: `tests/re2-i-rise-alone/bag.spec.ts`
- Modify: `tests/re2-i-rise-alone/fixtures.ts`（如需）

**Interfaces:**
- Consumes: 现有 `replaceJsonStringProperty`、`openBagFromCipher`
- Produces:
```ts
export function sealBag(args: {
  bag: StringBag
  rawPlain: string
  originalCipher: Uint8Array
  dirtySlotIds: ReadonlySet<string>
  dirtyOuterKeys?: ReadonlySet<string>
}): Uint8Array

/** Insert or replace a top-level JSON string property in raw plain. */
export function upsertJsonStringProperty(
  plain: string,
  propKey: string,
  unescapedStringValue: string
): string
```

- [ ] **Step 1: 写失败测试（外层插入 / 替换 / 零脏）**

在 `tests/re2-i-rise-alone/bag.spec.ts` 追加：

```ts
it('sealBag inserts missing IsUnLockAllVideo outer key', () => {
  const cipher = makeCipherFixture()
  const opened = openBagFromCipher(cipher)
  expect(opened.bag.has('IsUnLockAllVideo')).toBe(false)
  opened.bag.set('IsUnLockAllVideo', 'True')
  const sealed = sealBag({
    bag: opened.bag,
    rawPlain: opened.rawPlain,
    originalCipher: opened.originalCipher,
    dirtySlotIds: new Set(),
    dirtyOuterKeys: new Set(['IsUnLockAllVideo'])
  })
  const bagObj = JSON.parse(new TextDecoder().decode(decryptSaveDat(sealed))) as Record<string, unknown>
  expect(bagObj.IsUnLockAllVideo).toBe('True')
  expect(bagObj.Language).toBe('Chinese')
})

it('sealBag replaces existing outer string key', () => {
  const cipher = makeCipherFixture()
  const opened = openBagFromCipher(cipher)
  opened.bag.set('Language', 'English')
  const sealed = sealBag({
    bag: opened.bag,
    rawPlain: opened.rawPlain,
    originalCipher: opened.originalCipher,
    dirtySlotIds: new Set(),
    dirtyOuterKeys: new Set(['Language'])
  })
  const bagObj = JSON.parse(new TextDecoder().decode(decryptSaveDat(sealed))) as Record<string, unknown>
  expect(bagObj.Language).toBe('English')
})

it('sealBag empty dirtySlotIds and empty dirtyOuterKeys returns identical cipher', () => {
  const cipher = makeCipherFixture()
  const opened = openBagFromCipher(cipher)
  const sealed = sealBag({
    bag: opened.bag,
    rawPlain: opened.rawPlain,
    originalCipher: opened.originalCipher,
    dirtySlotIds: new Set(),
    dirtyOuterKeys: new Set()
  })
  expect(sealed).toEqual(opened.originalCipher)
})
```

- [ ] **Step 2: 跑测确认失败**

Run: `npm test -- tests/re2-i-rise-alone/bag.spec.ts`  
Expected: 新用例 FAIL（`dirtyOuterKeys` 未实现或插入未发生）

- [ ] **Step 3: 实现 `upsertJsonStringProperty` + 扩展 `sealBag`**

在 `bag.ts`：

```ts
export function upsertJsonStringProperty(
  plain: string,
  propKey: string,
  unescapedStringValue: string
): string {
  try {
    return replaceJsonStringProperty(plain, propKey, unescapedStringValue)
  } catch (e) {
    if (!(e instanceof ModuleError) || e.code !== 'MISSING_FIELD') throw e
  }
  // Insert after first top-level `{`
  let i = 0
  while (i < plain.length && plain[i] !== '{') i++
  if (i >= plain.length) throw new ModuleError('INVALID_FORMAT', ['bag'])
  const escapedKey = JSON.stringify(propKey)
  const escapedVal = JSON.stringify(unescapedStringValue)
  const insertion = `${escapedKey}:${escapedVal},`
  return plain.slice(0, i + 1) + insertion + plain.slice(i + 1)
}

export function sealBag(args: {
  bag: StringBag
  rawPlain: string
  originalCipher: Uint8Array
  dirtySlotIds: ReadonlySet<string>
  dirtyOuterKeys?: ReadonlySet<string>
}): Uint8Array {
  const outer = args.dirtyOuterKeys ?? new Set<string>()
  if (args.dirtySlotIds.size === 0 && outer.size === 0) {
    return new Uint8Array(args.originalCipher)
  }
  let plain = args.rawPlain
  for (const slotId of args.dirtySlotIds) {
    const dataKey = `${slotId}_Data`
    const newValue = args.bag.get(dataKey)
    if (newValue === undefined) throw new ModuleError('MISSING_FIELD', [dataKey])
    plain = replaceJsonStringProperty(plain, dataKey, newValue)
  }
  for (const key of outer) {
    const newValue = args.bag.get(key)
    if (newValue === undefined) throw new ModuleError('MISSING_FIELD', [key])
    plain = upsertJsonStringProperty(plain, key, newValue)
  }
  return encryptSaveDat(new TextEncoder().encode(plain))
}
```

导出 `upsertJsonStringProperty`（测试可直接测插入）。若 `replaceJsonStringProperty` 当前未导出，保持文件内可见即可，`upsert` 与之同文件。

- [ ] **Step 4: 跑测确认通过**

Run: `npm test -- tests/re2-i-rise-alone/bag.spec.ts`  
Expected: PASS（含旧用例）

- [ ] **Step 5: Commit**

```bash
git add src/games/re2-i-rise-alone/model/bag.ts tests/re2-i-rise-alone/bag.spec.ts
git commit -m "feat(re2ira): sealBag upsert for dirty outer bag keys"
```

---

### Task 2: 好感度模型 `favorability.ts`

**Files:**
- Create: `src/games/re2-i-rise-alone/model/favorability.ts`
- Test: `tests/re2-i-rise-alone/favorability.spec.ts`
- Modify: `tests/re2-i-rise-alone/fixtures.ts`（可选：手动槽补一条好感）

**Interfaces:**
- Produces:
```ts
export const FAVORABILITY_KEYS = [ /* 14 ids */ ] as const
export type FavorabilityKey = (typeof FAVORABILITY_KEYS)[number]
export const FAVORABILITY_MAX_FILL = 999
export function dataKeyFavor(k: FavorabilityKey): string
export function projectFavorability(data: Record<string, string>): Record<FavorabilityKey, number>
export function writeFavorability(data: Record<string, string>, key: FavorabilityKey, value: number): void
export function fillAllFavorability(data: Record<string, string>, value?: number): void
```

- [ ] **Step 1: 写失败测试**

创建 `tests/re2-i-rise-alone/favorability.spec.ts`：

```ts
import { describe, expect, it } from 'vitest'
import {
  FAVORABILITY_KEYS,
  FAVORABILITY_MAX_FILL,
  fillAllFavorability,
  projectFavorability,
  writeFavorability
} from '../../src/games/re2-i-rise-alone/model/favorability'

describe('re2ira favorability', () => {
  it('projects missing keys as 0 and upserts', () => {
    const data: Record<string, string> = { property_Property_MMFavorability: '10' }
    const proj = projectFavorability(data)
    expect(proj.MMFavorability).toBe(10)
    expect(proj.BZPFavorability).toBe(0)
    expect(FAVORABILITY_KEYS.length).toBeGreaterThanOrEqual(12)
    writeFavorability(data, 'BZPFavorability', 50)
    expect(data.property_Property_BZPFavorability).toBe('50')
    expect(projectFavorability(data).BZPFavorability).toBe(50)
  })

  it('fillAllFavorability writes max to every whitelist key', () => {
    const data: Record<string, string> = {}
    fillAllFavorability(data)
    for (const k of FAVORABILITY_KEYS) {
      expect(data[`property_Property_${k}`]).toBe(String(FAVORABILITY_MAX_FILL))
    }
  })

  it('rejects non-integer or negative', () => {
    const data: Record<string, string> = {}
    expect(() => writeFavorability(data, 'MMFavorability', -1)).toThrow()
    expect(() => writeFavorability(data, 'MMFavorability', 1.5)).toThrow()
  })
})
```

- [ ] **Step 2: 跑测确认失败**

Run: `npm test -- tests/re2-i-rise-alone/favorability.spec.ts`  
Expected: FAIL（模块不存在）

- [ ] **Step 3: 实现**

创建 `src/games/re2-i-rise-alone/model/favorability.ts`：

```ts
import { ModuleError } from '@sdk/error'

export const FAVORABILITY_KEYS = [
  'MMFavorability',
  'BZPFavorability',
  'LBNFavorability',
  'LQTFavorability',
  'XFPFavorability',
  'XXGFavorability',
  'WDLYFavorability',
  'ZXSNFavorability',
  'DBNFavorability',
  'MSFavorability',
  'PZFavorability',
  'XJMFavorability',
  'LJFavorability',
  'NAMFavorability'
] as const
export type FavorabilityKey = (typeof FAVORABILITY_KEYS)[number]

export const FAVORABILITY_MAX_FILL = 999

export function dataKeyFavor(k: FavorabilityKey): string {
  return `property_Property_${k}`
}

export function projectFavorability(data: Record<string, string>): Record<FavorabilityKey, number> {
  const out = {} as Record<FavorabilityKey, number>
  for (const k of FAVORABILITY_KEYS) {
    const raw = data[dataKeyFavor(k)]
    out[k] = raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : 0
  }
  return out
}

export function writeFavorability(
  data: Record<string, string>,
  key: FavorabilityKey,
  value: number
): void {
  if (!Number.isInteger(value) || value < 0) throw new ModuleError('INVALID_FORMAT', [key])
  data[dataKeyFavor(key)] = String(value)
}

export function fillAllFavorability(
  data: Record<string, string>,
  value: number = FAVORABILITY_MAX_FILL
): void {
  for (const k of FAVORABILITY_KEYS) writeFavorability(data, k, value)
}
```

- [ ] **Step 4: 跑测确认通过**

Run: `npm test -- tests/re2-i-rise-alone/favorability.spec.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/games/re2-i-rise-alone/model/favorability.ts tests/re2-i-rise-alone/favorability.spec.ts
git commit -m "feat(re2ira): favorability whitelist model with upsert and fill-all"
```

---

### Task 3: 图鉴模型 `codex.ts`

**Files:**
- Create: `src/games/re2-i-rise-alone/model/codex.ts`
- Test: `tests/re2-i-rise-alone/codex.spec.ts`

**Interfaces:**
- Produces:
```ts
export const UNLOCK_ALL_VIDEO_KEY = 'IsUnLockAllVideo'
export function readUnlockAllVideo(bag: StringBag): boolean
export function writeUnlockAllVideo(bag: StringBag, enabled: boolean): void
```

- [ ] **Step 1: 写失败测试**

```ts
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
```

- [ ] **Step 2: 跑测确认失败**

Run: `npm test -- tests/re2-i-rise-alone/codex.spec.ts`  
Expected: FAIL

- [ ] **Step 3: 实现**

```ts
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
```

- [ ] **Step 4: 跑测确认通过**

Run: `npm test -- tests/re2-i-rise-alone/codex.spec.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/games/re2-i-rise-alone/model/codex.ts tests/re2-i-rise-alone/codex.spec.ts
git commit -m "feat(re2ira): IsUnLockAllVideo bag helpers"
```

---

### Task 4: 接线 `parse.ts`（state / setters / serialize / validate）

**Files:**
- Modify: `src/games/re2-i-rise-alone/parse.ts`
- Modify: `tests/re2-i-rise-alone/module.spec.ts`
- Create or Modify: `tests/re2-i-rise-alone/favorability-codex-parse.spec.ts`

**Interfaces:**
- Consumes: Task 1–3 APIs
- Produces:
```ts
export interface Re2IraState {
  // existing fields...
  favorability: Record<FavorabilityKey, number>
  unlockAllVideo: boolean
  dirtyOuterKeys: Set<string>
}

export function setFavorability(state: Re2IraState, key: FavorabilityKey, value: number): void
export function fillFavorability(state: Re2IraState): void
export function setUnlockAllVideo(state: Re2IraState, enabled: boolean): void
```

- [ ] **Step 1: 写失败测试**

```ts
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

  it('fillFavorability upserts all keys on current slot', () => {
    const state = parse([{ relativePath: 'SaveData.dat', bytes: makeCipherFixture() }], {
      slotId: AUTO_SLOT_ID
    })
    fillFavorability(state)
    expect(state.favorability.LJFavorability).toBe(999)
  })
})
```

- [ ] **Step 2: 跑测确认失败**

Run: `npm test -- tests/re2-i-rise-alone/favorability-codex-parse.spec.ts`  
Expected: FAIL

- [ ] **Step 3: 改 `parse.ts`**

要点（完整合并进现有文件）：

```ts
import { projectFavorability, writeFavorability, fillAllFavorability, type FavorabilityKey } from './model/favorability'
import { readUnlockAllVideo, writeUnlockAllVideo, UNLOCK_ALL_VIDEO_KEY } from './model/codex'

export interface Re2IraState {
  // ...existing...
  favorability: Record<FavorabilityKey, number>
  unlockAllVideo: boolean
  dirtyOuterKeys: Set<string>
}

// parse(): 增加
favorability: projectFavorability(parsed.Data),
unlockAllVideo: readUnlockAllVideo(opened.bag),
dirtyOuterKeys: new Set(),

export function setFavorability(state: Re2IraState, key: FavorabilityKey, value: number): void {
  writeFavorability(state.data, key, value)
  state.savedRaw.Data = state.data
  state.bag.set(`${state.slotId}_Data`, JSON.stringify(state.savedRaw))
  state.favorability = projectFavorability(state.data)
  state.dirty = true
}

export function fillFavorability(state: Re2IraState): void {
  fillAllFavorability(state.data)
  state.savedRaw.Data = state.data
  state.bag.set(`${state.slotId}_Data`, JSON.stringify(state.savedRaw))
  state.favorability = projectFavorability(state.data)
  state.dirty = true
}

export function setUnlockAllVideo(state: Re2IraState, enabled: boolean): void {
  writeUnlockAllVideo(state.bag, enabled)
  state.unlockAllVideo = enabled
  state.dirtyOuterKeys.add(UNLOCK_ALL_VIDEO_KEY)
  state.dirty = true
}

export function serialize(state: Re2IraState): SerializedFile[] {
  const bytes = sealBag({
    bag: state.bag,
    rawPlain: state.rawPlain,
    originalCipher: state.originalCipher,
    dirtySlotIds: state.dirty && /* slot-only dirty? */ 
      // 用：若 favorability/resources 改过则含 slotId；更稳：维护 dirtySlot 标志
      // 约定：setResource/setFavorability/fill 时 state.dirtySlot = true
      state.dirtySlot ? new Set([state.slotId]) : new Set(),
    dirtyOuterKeys: state.dirtyOuterKeys
  })
  return [{ relativePath: state.relativePath, bytes }]
}
```

实现时用明确字段避免歧义：

```ts
dirtySlot: boolean  // setResource / setFavorability / fillFavorability → true
// dirty = dirtySlot || dirtyOuterKeys.size > 0
```

`setResource` 同步设 `dirtySlot = true`。`validate` 对 `favorability` 各项做与资源相同的整数校验。

- [ ] **Step 4: 跑相关测**

Run: `npm test -- tests/re2-i-rise-alone`  
Expected: PASS（更新旧 `module.spec` / `bag` 调用 `sealBag` 处可省略 `dirtyOuterKeys`）

- [ ] **Step 5: Commit**

```bash
git add src/games/re2-i-rise-alone/parse.ts tests/re2-i-rise-alone/favorability-codex-parse.spec.ts tests/re2-i-rise-alone/module.spec.ts
git commit -m "feat(re2ira): wire favorability and unlock-all-video into parse/serialize"
```

---

### Task 5: UI Tabs + i18n

**Files:**
- Create: `src/games/re2-i-rise-alone/views/FavorabilityTab.vue`
- Create: `src/games/re2-i-rise-alone/views/CodexTab.vue`
- Modify: `src/games/re2-i-rise-alone/views/index.ts`
- Modify: `src/host/i18n/zh.ts`、`src/host/i18n/en.ts`
- Modify: `src/games/re2-i-rise-alone/model/resources.ts`（删过时 Favorability 注释即可）

**Interfaces:**
- Consumes: `setFavorability` / `fillFavorability` / `setUnlockAllVideo` / `useRe2IraEditor`

- [ ] **Step 1: i18n**

`zh.ts` `r2ira` 段扩展：

```ts
tabs: {
  resources: '资源',
  favorability: '好感度',
  codex: '图鉴'
},
favorability: {
  hint: '当前存档槽角色好感；缺键保存时补建。一键拉满写入 999。请先退出游戏。',
  fillAll: '一键拉满',
  MMFavorability: '妹妹',
  BZPFavorability: '包租婆',
  LBNFavorability: '老板娘',
  LQTFavorability: '李青铜',
  XFPFavorability: '小富婆',
  XXGFavorability: 'XXG',
  WDLYFavorability: 'WDLY',
  ZXSNFavorability: 'ZXSN',
  DBNFavorability: 'DBN',
  MSFavorability: 'MS',
  PZFavorability: 'PZ',
  XJMFavorability: 'XJM',
  LJFavorability: '雷军',
  NAMFavorability: 'NAM'
},
codex: {
  hint: '账号级：写入 IsUnLockAllVideo，与当前选中槽无关。先退出游戏；Steam Cloud 可能回滚。若开启后故事仍大面积锁定，需再解包查其它键。',
  unlockAll: '解锁全部图鉴故事',
  unlocked: '已开启全解锁',
  locked: '未开启全解锁'
}
```

`en.ts` 对等英文。待校正的缩写名实现期若从游戏 Language 表找到正式名则改 i18n，不改键 Id。

- [ ] **Step 2: FavorabilityTab.vue**

对齐 `ResourcesTab.vue`：列表 `FAVORABILITY_KEYS` + `el-input-number`；按钮调用 `fillFavorability`。

- [ ] **Step 3: CodexTab.vue**

显示 hint；`el-switch` 绑定 `unlockAllVideo`，`@change` → `setUnlockAllVideo`。或主按钮切换，与 switch 二选一，推荐 switch。

- [ ] **Step 4: 登记 views**

```ts
export const re2IraViews: ViewSpec[] = [
  { id: 'resources', labelKey: 'r2ira.tabs.resources', component: ResourcesTab },
  { id: 'favorability', labelKey: 'r2ira.tabs.favorability', component: FavorabilityTab },
  { id: 'codex', labelKey: 'r2ira.tabs.codex', component: CodexTab }
]
```

- [ ] **Step 5: typecheck + 模块测**

Run: `npm run typecheck` 与 `npm test -- tests/re2-i-rise-alone`  
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/games/re2-i-rise-alone/views src/host/i18n/zh.ts src/host/i18n/en.ts
git commit -m "feat(re2ira): favorability and codex tabs with i18n"
```

---

### Task 6: 文档 + HANDTEST + 图鉴验收闸门

**Files:**
- Modify: `docs/games/re2-i-rise-alone.md`、`.en.md`
- Modify: `docs/HANDTEST.md`
- Modify: `CHANGELOG.md`、`CHANGELOG.en.md`（Unreleased）
- Modify: `README.md` / `README.en.md` 支持说明一行（若写了「不含好感/图鉴」则改掉）

- [ ] **Step 1: 更新游戏文档**

可编辑表增加「好感度」「图鉴」两行；注明账号级 `IsUnLockAllVideo`；注明人设 `???` 非本期。

- [ ] **Step 2: HANDTEST 勾项**

```md
- [ ] 重生2：好感度改数后游戏内心形一致
- [ ] 重生2：开启「解锁全部图鉴故事」后角色收集/故事列表解锁
- [ ] 若图鉴仍大面积锁定：停止宣称完成，再解包（勿发版该项）
```

- [ ] **Step 3: CHANGELOG Unreleased**

中英各加「好感度 Tab」「图鉴全解锁开关」条目。

- [ ] **Step 4: 全量 re2 测**

Run: `npm test -- tests/re2-i-rise-alone`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add docs CHANGELOG.md CHANGELOG.en.md README.md README.en.md
git commit -m "docs(re2ira): favorability and codex unlock notes and HANDTEST gate"
```

- [ ] **Step 6: 手测闸门（人工）**

按设计「图鉴验收闸门」在真机验证。失败则开后续探路任务，**不**在本计划内假装完成。

---

## Spec coverage (self-review)

| Spec 项 | Task |
|---------|------|
| 好感白名单 upsert + 拉满 999 | 2, 4, 5 |
| `IsUnLockAllVideo` True/False | 3, 4, 5 |
| `sealBag` 外层插入/替换 | 1 |
| 两独立 Tab + i18n | 5 |
| 零编辑密文不变 | 1, 4 |
| 图鉴验收闸门 / 再解包 | 6 |
| 非目标（细粒度路径、Value 旗） | 未实现（正确） |
| 别名键不编辑 | 2 白名单不含 |

无 TBD 步骤；`dirtySlot` 字段在 Task 4 写清，避免与外层脏混淆。
