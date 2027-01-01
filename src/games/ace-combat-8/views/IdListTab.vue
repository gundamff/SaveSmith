<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '@host/i18n'
import {
  assaultLabel,
  CATALOG_ASSAULT,
  CATALOG_EMBLEMS,
  CATALOG_SKINS,
  emblemLabel,
  matchesQuery,
  skinLabel
} from '../model/catalog'
import { findUInt32ArrayProperty, readUInt32Array } from '../model/gvas'
import { setContainsManyU32, setContainsU32 } from '../model/ownedLists'
import { refreshView } from '../parse'
import { useAc8Editor } from './inject'

const props = defineProps<{
  kind: 'skins' | 'emblems' | 'assault'
}>()

const editor = useAc8Editor()
const search = ref('')
const onlyLocked = ref(false)

const catalogItems = computed(() => {
  if (props.kind === 'skins') return CATALOG_SKINS
  if (props.kind === 'emblems') return CATALOG_EMBLEMS
  return CATALOG_ASSAULT
})
const listName = computed(() => {
  if (props.kind === 'skins') return 'UnlockedSkinIdList'
  if (props.kind === 'emblems') return 'UnlockedEmblemIdList'
  return 'OwnedAssaultRecords'
})
const newlyName = computed(() => {
  if (props.kind === 'skins') return 'NewlyUnlockedSkinIdList'
  if (props.kind === 'emblems') return 'NewlyUnlockedEmblemIdList'
  return 'NewAssaultRecords'
})

const unlocked = computed(() => {
  void editor.rev
  const field = findUInt32ArrayProperty(editor.save.patch.bytes, listName.value)
  return new Set(field ? readUInt32Array(editor.save.patch.bytes, field) : [])
})

const rows = computed(() => {
  void editor.rev
  const q = search.value
  const set = unlocked.value
  const label = props.kind === 'skins' ? skinLabel : props.kind === 'emblems' ? emblemLabel : assaultLabel
  const ids = new Set<number>([...catalogItems.value.map((x) => x.id), ...set])
  return [...ids]
    .sort((a, b) => a - b)
    .map((id) => ({ id, name: label(id), on: set.has(id) }))
    .filter((r) => matchesQuery(r.id, r.name, q) && (!onlyLocked.value || !r.on))
})

function toggle(id: number, on: boolean): void {
  editor.markDirty(() => {
    setContainsU32(editor.save.patch, listName.value, id, on, newlyName.value)
    refreshView(editor.save)
  })
}

function setVisible(on: boolean): void {
  editor.markDirty(() => {
    // One UE54 rewrite for the whole visible set (ac8-save-editor Check All).
    setContainsManyU32(
      editor.save.patch,
      listName.value,
      rows.value.map((r) => r.id),
      on,
      newlyName.value
    )
    refreshView(editor.save)
  })
}
</script>

<template>
  <div :data-ss-rev="editor.rev">
    <el-alert
      v-if="kind === 'skins'"
      type="warning"
      show-icon
      :closable="false"
      :title="t('ac8.lists.skinsDlcWarn')"
      class="warn"
    />
    <p class="hint">{{ t(kind === 'skins' ? 'ac8.lists.skinsHint' : kind === 'emblems' ? 'ac8.lists.emblemsHint' : 'ac8.lists.assaultHint') }}</p>
    <div class="toolbar">
      <el-input v-model="search" :placeholder="t('ac8.lists.searchName')" clearable style="max-width: 260px" />
      <el-checkbox v-model="onlyLocked">{{ t('ac8.lists.onlyLocked') }}</el-checkbox>
      <el-button type="primary" @click="setVisible(true)">{{ t('ac8.lists.unlockVisible') }}</el-button>
      <el-button @click="setVisible(false)">{{ t('ac8.lists.lockVisible') }}</el-button>
      <span class="meta">{{ unlocked.size }} / {{ catalogItems.length }}</span>
    </div>
    <el-table :data="rows" height="520" stripe>
      <el-table-column prop="id" :label="t('ac8.lists.id')" width="110" />
      <el-table-column prop="name" :label="t('ac8.lists.name')" min-width="280" />
      <el-table-column :label="t('ac8.lists.unlocked')" width="120">
        <template #default="{ row }">
          <el-switch :model-value="row.on" @change="(v: string | number | boolean) => toggle(row.id, Boolean(v))" />
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.warn {
  margin-bottom: 12px;
}
.hint {
  color: var(--el-text-color-secondary);
  margin: 0 0 12px;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}
.meta {
  color: var(--el-text-color-secondary);
}
</style>
