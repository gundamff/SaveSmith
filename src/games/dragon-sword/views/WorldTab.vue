<script setup lang="ts">
import { computed } from 'vue'
import { t } from '../i18n'
import { useDsEditor } from './inject'

const MAX = 99_999_999
const MAX_HOURS = 99_999

interface UserSnapshot {
  nickName: string
  playHours: number
  playMinutes: number
  regionCid: number
  sectionUid: string
  posX: number
  posY: number
  posZ: number
}

const editor = useDsEditor()

const snap = computed((): UserSnapshot => {
  void editor.rev
  const user = editor.save.user
  const playTime = Number.isFinite(editor.save.playTime) ? Math.max(0, Math.floor(editor.save.playTime)) : 0
  return {
    nickName: editor.save.nickName,
    playHours: Math.floor(playTime / 3600),
    playMinutes: Math.floor((playTime % 3600) / 60),
    regionCid: user.regionCid,
    sectionUid: user.sectionUid,
    posX: user.posX,
    posY: user.posY,
    posZ: user.posZ
  }
})

function changeNick(v: string): void {
  editor.markDirty(() => {
    editor.save.nickName = v
  })
}

function changeHours(v: number | undefined): void {
  if (v === undefined || Number.isNaN(v)) return
  editor.markDirty(() => {
    const hours = Math.max(0, Math.min(MAX_HOURS, Math.floor(v)))
    const rest = Math.max(0, Math.floor(editor.save.playTime)) % 3600
    editor.save.playTime = hours * 3600 + rest
  })
}

function changeMinutes(v: number | undefined): void {
  if (v === undefined || Number.isNaN(v)) return
  editor.markDirty(() => {
    const minutes = Math.max(0, Math.min(59, Math.floor(v)))
    const current = Math.max(0, Math.floor(editor.save.playTime))
    const hours = Math.floor(current / 3600)
    const seconds = current % 60
    editor.save.playTime = hours * 3600 + minutes * 60 + seconds
  })
}

function changeRegion(v: number | undefined): void {
  if (v === undefined || Number.isNaN(v)) return
  editor.markDirty(() => {
    editor.save.user.regionCid = Math.max(0, Math.floor(v))
  })
}

function changeSection(v: string): void {
  editor.markDirty(() => {
    editor.save.user.sectionUid = v.trim() === '' ? '0' : v.trim()
  })
}

function changePos(field: 'posX' | 'posY' | 'posZ', v: number | undefined): void {
  if (v === undefined || Number.isNaN(v)) return
  editor.markDirty(() => {
    editor.save.user[field] = v
  })
}
</script>

<template>
  <div :data-ss-rev="editor.rev">
    <p class="hint">{{ t('world.crewHint') }}</p>
    <p class="hint">{{ t('world.playHint') }}</p>
    <div class="grid">
      <label class="field wide">
        <span>{{ t('world.crewName') }}</span>
        <el-input
          size="small"
          :model-value="snap.nickName"
          @update:model-value="(v) => changeNick(String(v ?? ''))"
        />
      </label>
      <label class="field">
        <span>{{ t('world.playHours') }}</span>
        <el-input-number
          size="small"
          :model-value="snap.playHours"
          :min="0"
          :max="MAX_HOURS"
          controls-position="right"
          @update:model-value="(v) => changeHours(v ?? undefined)"
        />
      </label>
      <label class="field">
        <span>{{ t('world.playMinutes') }}</span>
        <el-input-number
          size="small"
          :model-value="snap.playMinutes"
          :min="0"
          :max="59"
          controls-position="right"
          @update:model-value="(v) => changeMinutes(v ?? undefined)"
        />
      </label>
      <label class="field">
        <span>{{ t('world.region') }}</span>
        <el-input-number
          size="small"
          :model-value="snap.regionCid"
          :min="0"
          :max="MAX"
          controls-position="right"
          @update:model-value="(v) => changeRegion(v ?? undefined)"
        />
      </label>
      <label class="field">
        <span>{{ t('world.section') }}</span>
        <el-input
          size="small"
          :model-value="snap.sectionUid"
          @update:model-value="(v) => changeSection(String(v ?? ''))"
        />
      </label>
      <label class="field">
        <span>{{ t('world.posX') }}</span>
        <el-input-number
          size="small"
          :model-value="snap.posX"
          :min="-MAX"
          :max="MAX"
          controls-position="right"
          @update:model-value="(v) => changePos('posX', v ?? undefined)"
        />
      </label>
      <label class="field">
        <span>{{ t('world.posY') }}</span>
        <el-input-number
          size="small"
          :model-value="snap.posY"
          :min="-MAX"
          :max="MAX"
          controls-position="right"
          @update:model-value="(v) => changePos('posY', v ?? undefined)"
        />
      </label>
      <label class="field">
        <span>{{ t('world.posZ') }}</span>
        <el-input-number
          size="small"
          :model-value="snap.posZ"
          :min="-MAX"
          :max="MAX"
          controls-position="right"
          @update:model-value="(v) => changePos('posZ', v ?? undefined)"
        />
      </label>
    </div>
  </div>
</template>

<style scoped>
.hint {
  margin: 0 0 8px;
  font-size: 12px;
  opacity: 0.75;
}
.grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  min-width: 160px;
}
.wide {
  min-width: 240px;
}
</style>
