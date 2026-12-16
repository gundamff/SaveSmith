<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { locale, t, translateError } from '@host/i18n'
import { affixLabel, gemBlurb, gemName } from '../catalog/powers'
import {
  SHAPES,
  accepts,
  addGem,
  affixCap,
  allowsSub,
  equippedHashes,
  maxGemLevels,
  pendingLevelFills,
  removeGem,
  updateGem,
  type GemStone
} from '../model/gems'
import { useLc2Editor } from './inject'

interface Draft {
  index: number
  slotType: number
  mainId: string
  mainLevel: number
  subId: string | null
  subLevel: number
}

const editor = useLc2Editor()
const search = ref('')
const shapeFilter = ref(0)
const equipFilter = ref(0)
const addShape = ref(1)
const draft = ref<Draft | null>(null)

const editable = computed(() => {
  void editor.rev
  return editor.save.listKind === 'array'
})

const rows = computed(() => {
  void editor.rev
  void locale.value
  const q = search.value.trim().toLowerCase()
  const shape = shapeFilter.value
  const equip = equipFilter.value
  const equipped = equippedHashes(editor.save)
  return editor.save.gems.flatMap((gem, index) => {
    if (gem.removed) return []
    if (shape !== 0 && gem.slotType !== shape) return []
    const on = equipped.has(gem.hashId)
    if (equip === 1 && !on) return []
    if (equip === 2 && on) return []
    const main = gemName(gem.mainId, locale.value)
    const mainBlurb = gemBlurb(gem.mainId, locale.value)
    const sub = gem.subId ? gemName(gem.subId, locale.value) : t('lc2.gems.none')
    const subBlurb = gem.subId ? gemBlurb(gem.subId, locale.value) : ''
    if (q && !`${main} ${mainBlurb} ${sub} ${subBlurb} ${gem.mainId} ${gem.subId ?? ''}`.toLowerCase().includes(q)) return []
    return [
      {
        index,
        hashId: gem.hashId,
        main,
        mainBlurb,
        sub,
        subBlurb,
        slotType: gem.slotType,
        mainLevel: gem.mainLevel,
        subLevel: gem.subLevel,
        equipped: on
      }
    ]
  })
})

const addShapes = computed(() => {
  void editor.rev
  const seen = new Set(editor.save.gems.filter((g) => !g.removed).map((g) => g.slotType))
  return SHAPES.filter((s) => seen.has(s.id))
})

function shapeLabel(slotType: number): string {
  const known = SHAPES.find((s) => s.id === slotType)
  return known ? t(known.labelKey) : String(slotType)
}

function open(index: number): void {
  const gem = editor.save.gems[index]
  if (!gem || gem.removed) return
  draft.value = {
    index,
    slotType: gem.slotType,
    mainId: gem.mainId,
    mainLevel: gem.mainLevel,
    subId: allowsSub(gem.slotType) ? gem.subId : null,
    subLevel: gem.subLevel ?? 1
  }
}

function currentGem(): GemStone | undefined {
  const d = draft.value
  if (!d) return undefined
  return editor.save.gems[d.index]
}

function shapeOk(slotType: number): boolean {
  const d = draft.value
  const gem = currentGem()
  if (!d || !gem) return false
  if (slotType === gem.originalSlotType && d.mainId === gem.originalMainId && d.subId === gem.originalSubId) {
    return true
  }
  return accepts(editor.save, slotType, d.mainId, d.subId)
}

const shapeChoices = computed(() => {
  void editor.rev
  const d = draft.value
  const gem = d ? editor.save.gems[d.index] : undefined
  const ids = new Set<number>(SHAPES.map((s) => s.id))
  if (gem) ids.add(gem.originalSlotType)
  if (d) ids.add(d.slotType)
  return [...ids].sort((a, b) => a - b)
})

function idsFor(kind: 'main' | 'sub'): string[] {
  const d = draft.value
  if (!d) return []
  if (kind === 'sub' && !allowsSub(d.slotType)) return []
  const map = kind === 'main' ? editor.save.legalMain : editor.save.legalSub
  const list = [...(map[d.slotType] ?? [])]
  const current = kind === 'main' ? d.mainId : d.subId
  if (current && !list.includes(current)) list.unshift(current)
  return list
}

function bound(which: 'min' | 'max', kind: 'main' | 'sub'): number {
  const d = draft.value
  const gem = currentGem()
  const id = kind === 'main' ? d?.mainId : d?.subId
  const cap = d && id ? affixCap(id, d.slotType) : 5
  if (!d || !gem || d.slotType !== gem.originalSlotType) return which === 'min' ? 1 : cap
  const sameId = kind === 'main' ? d.mainId === gem.originalMainId : d.subId === gem.originalSubId
  if (!sameId) return which === 'min' ? 1 : cap
  const original = kind === 'main' ? gem.originalMainLevel : (gem.originalSubLevel ?? 1)
  return which === 'min' ? Math.min(1, original) : Math.max(cap, original)
}

function clampDraft(d: Draft, gem: GemStone): void {
  const mainCap = affixCap(d.mainId, d.slotType)
  const mainKeep =
    d.slotType === gem.originalSlotType && d.mainId === gem.originalMainId && d.mainLevel === gem.originalMainLevel
  if (!mainKeep && d.mainLevel > mainCap) d.mainLevel = mainCap
  if (d.subId) {
    const subCap = affixCap(d.subId, d.slotType)
    const subKeep =
      d.slotType === gem.originalSlotType && d.subId === gem.originalSubId && d.subLevel === gem.originalSubLevel
    if (!subKeep && d.subLevel > subCap) d.subLevel = subCap
  }
}

function setShape(slotType: number): void {
  const d = draft.value
  const gem = currentGem()
  const slot = Number(slotType)
  if (!d || !gem) return
  d.slotType = slot
  const mains = editor.save.legalMain[slot] ?? []
  const mainKept = mains.includes(d.mainId) || (slot === gem.originalSlotType && d.mainId === gem.originalMainId)
  if (!mainKept && mains[0]) d.mainId = mains[0]
  if (!allowsSub(slot)) {
    d.subId = null
  } else {
    const subs = editor.save.legalSub[slot] ?? []
    const subKept = !d.subId || subs.includes(d.subId) || (slot === gem.originalSlotType && d.subId === gem.originalSubId)
    if (!subKept) d.subId = null
  }
  clampDraft(d, gem)
}

function setMain(id: string): void {
  const d = draft.value
  const gem = currentGem()
  if (!d || !gem) return
  d.mainId = id
  clampDraft(d, gem)
}

function setSub(id: string): void {
  const d = draft.value
  const gem = currentGem()
  if (!d || !gem) return
  d.subId = id ? id : null
  clampDraft(d, gem)
}

function canCommit(): boolean {
  const d = draft.value
  const gem = currentGem()
  if (!d || !gem) return false
  if (d.subId && !allowsSub(d.slotType)) return false
  if (!shapeOk(d.slotType)) return false
  const mainCap = affixCap(d.mainId, d.slotType)
  const mainKeep = d.slotType === gem.originalSlotType && d.mainLevel === gem.originalMainLevel
  if (!mainKeep && (d.mainLevel < 1 || d.mainLevel > mainCap)) return false
  if (d.subId) {
    const subCap = affixCap(d.subId, d.slotType)
    const subKeep = d.slotType === gem.originalSlotType && d.subLevel === gem.originalSubLevel
    if (!subKeep && (d.subLevel < 1 || d.subLevel > subCap)) return false
  }
  return true
}

function commit(): void {
  const d = draft.value
  if (!d || !canCommit()) return
  editor.markDirty(() => {
    updateGem(editor.save, d.index, {
      slotType: d.slotType,
      mainId: d.mainId,
      mainLevel: d.mainLevel,
      subId: d.subId,
      subLevel: d.subId ? d.subLevel : null
    })
  })
  draft.value = null
}

async function removeCurrent(): Promise<void> {
  const d = draft.value
  if (!d) return
  try {
    await ElMessageBox.confirm(t('lc2.gems.deleteConfirm'), t('lc2.gems.confirmTitle'), {
      type: 'warning',
      confirmButtonText: t('lc2.gems.confirm'),
      cancelButtonText: t('lc2.gems.cancel')
    })
  } catch {
    return
  }
  const index = d.index
  editor.markDirty(() => removeGem(editor.save, index))
  draft.value = null
}

function add(): void {
  const shape = addShapes.value.some((s) => s.id === addShape.value)
    ? addShape.value
    : addShapes.value[0]?.id
  if (shape === undefined) return
  try {
    editor.markDirty(() => addGem(editor.save, shape))
  } catch (e) {
    ElMessage.error(translateError(e))
  }
}

async function fillLevels(): Promise<void> {
  if (pendingLevelFills(editor.save) === 0) return
  try {
    await ElMessageBox.confirm(t('lc2.gems.fillLevelsConfirm'), t('lc2.gems.confirmTitle'), {
      type: 'warning',
      confirmButtonText: t('lc2.gems.confirm'),
      cancelButtonText: t('lc2.gems.cancel')
    })
  } catch {
    return
  }
  if (pendingLevelFills(editor.save) === 0) return
  draft.value = null
  editor.markDirty(() => maxGemLevels(editor.save))
}
</script>

<template>
  <div class="lc2-gems" :data-ss-rev="editor.rev">
    <p class="lc2-hint">{{ t('lc2.gems.hint') }}</p>
    <p v-if="!editable" class="lc2-hint">{{ t('lc2.gems.empty') }}</p>
    <div v-else class="lc2-bar">
      <el-input v-model="search" clearable :placeholder="t('lc2.gems.search')" style="width: 220px" />
      <el-select v-model="shapeFilter" style="width: 140px">
        <el-option :label="t('lc2.gems.allShapes')" :value="0" />
        <el-option v-for="shape in SHAPES" :key="shape.id" :label="t(shape.labelKey)" :value="shape.id" />
      </el-select>
      <el-select v-model="equipFilter" style="width: 140px">
        <el-option :label="t('lc2.gems.allEquip')" :value="0" />
        <el-option :label="t('lc2.gems.equipped')" :value="1" />
        <el-option :label="t('lc2.gems.unequipped')" :value="2" />
      </el-select>
      <span class="lc2-count">{{ t('lc2.gems.count', rows.length) }}</span>
      <el-select v-if="addShapes.length" v-model="addShape" style="width: 140px">
        <el-option v-for="shape in addShapes" :key="shape.id" :label="t(shape.labelKey)" :value="shape.id" />
      </el-select>
      <el-button v-if="addShapes.length" type="primary" @click="add">{{ t('lc2.gems.add') }}</el-button>
      <el-button @click="fillLevels">{{ t('lc2.gems.fillLevels') }}</el-button>
    </div>
    <el-table v-if="editable" :data="rows" row-key="hashId" size="small" max-height="560">
      <el-table-column :label="t('lc2.gems.equip')" width="90">
        <template #default="{ row }">
          <el-tag :type="row.equipped ? 'success' : 'info'" size="small">
            {{ row.equipped ? t('lc2.gems.equipped') : t('lc2.gems.unequipped') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('lc2.gems.main')" min-width="240">
        <template #default="{ row }">
          <div>{{ row.main }}</div>
          <div v-if="row.mainBlurb" class="lc2-blurb">{{ row.mainBlurb }}</div>
        </template>
      </el-table-column>
      <el-table-column :label="t('lc2.gems.shape')" width="100">
        <template #default="{ row }">{{ shapeLabel(row.slotType) }}</template>
      </el-table-column>
      <el-table-column :label="t('lc2.gems.level')" width="90">
        <template #default="{ row }">
          <span>{{ row.mainLevel }}</span>
          <span v-if="row.subLevel != null"> / {{ row.subLevel }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('lc2.gems.sub')" min-width="220">
        <template #default="{ row }">
          <div>{{ row.sub }}</div>
          <div v-if="row.subBlurb" class="lc2-blurb">{{ row.subBlurb }}</div>
        </template>
      </el-table-column>
      <el-table-column :label="t('lc2.gems.hash')" width="120" prop="hashId" />
      <el-table-column width="90">
        <template #default="{ row }">
          <el-button link type="primary" @click="open(row.index)">{{ t('lc2.gems.edit') }}</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      :model-value="draft !== null"
      :title="t('lc2.gems.edit')"
      width="640px"
      @close="draft = null"
    >
      <el-form v-if="draft" label-width="90px">
        <el-form-item :label="t('lc2.gems.shape')">
          <el-select :model-value="draft.slotType" style="width: 100%" @update:model-value="setShape">
            <el-option v-for="shape in shapeChoices" :key="shape" :label="shapeLabel(shape)" :value="shape" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('lc2.gems.main')">
          <el-select :model-value="draft.mainId" filterable style="width: 100%" @update:model-value="setMain">
            <el-option
              v-for="id in idsFor('main')"
              :key="id"
              :label="affixLabel(id, locale)"
              :value="id"
            />
          </el-select>
          <p v-if="gemBlurb(draft.mainId, locale)" class="lc2-blurb">{{ gemBlurb(draft.mainId, locale) }}</p>
        </el-form-item>
        <el-form-item :label="t('lc2.gems.level')">
          <el-input-number
            :model-value="draft.mainLevel"
            :min="bound('min', 'main')"
            :max="bound('max', 'main')"
            :step="1"
            @update:model-value="(v: number | undefined) => draft && (draft.mainLevel = v ?? draft.mainLevel)"
          />
        </el-form-item>
        <el-form-item v-if="allowsSub(draft.slotType)" :label="t('lc2.gems.sub')">
          <el-select
            :model-value="draft.subId ?? ''"
            filterable
            style="width: 100%"
            @update:model-value="setSub"
          >
            <el-option :label="t('lc2.gems.none')" value="" />
            <el-option
              v-for="id in idsFor('sub')"
              :key="id"
              :label="affixLabel(id, locale)"
              :value="id"
            />
          </el-select>
          <p v-if="draft.subId && gemBlurb(draft.subId, locale)" class="lc2-blurb">{{ gemBlurb(draft.subId, locale) }}</p>
        </el-form-item>
        <p v-else class="lc2-blurb">{{ t('lc2.gems.hexNoSub') }}</p>
        <el-form-item v-if="draft.subId" :label="t('lc2.gems.level')">
          <el-input-number
            :model-value="draft.subLevel"
            :min="bound('min', 'sub')"
            :max="bound('max', 'sub')"
            :step="1"
            @update:model-value="(v: number | undefined) => draft && (draft.subLevel = v ?? draft.subLevel)"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="danger" @click="removeCurrent">{{ t('lc2.gems.delete') }}</el-button>
        <el-button @click="draft = null">{{ t('lc2.gems.cancel') }}</el-button>
        <el-button type="primary" :disabled="!canCommit()" @click="commit">{{ t('lc2.gems.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.lc2-hint {
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}
.lc2-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}
.lc2-count {
  color: var(--el-text-color-secondary);
}
.lc2-blurb {
  margin: 6px 0 0;
  color: var(--el-text-color-secondary);
  line-height: 1.4;
  font-size: 12px;
}
</style>
