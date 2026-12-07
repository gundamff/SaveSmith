<script setup lang="ts">
import { computed } from 'vue'
import { t } from '@host/i18n'
import { FAVORABILITY_KEYS, FAVORABILITY_MAX_FILL, type FavorabilityKey } from '../model/favorability'
import { fillFavorability, setFavorability } from '../parse'
import { useRe2IraEditor } from './inject'

const editor = useRe2IraEditor()
const favorability = computed(() => {
  void editor.rev
  return editor.save.favorability
})

function change(key: FavorabilityKey, v: number | undefined): void {
  if (v === undefined || Number.isNaN(v)) return
  editor.markDirty(() => {
    setFavorability(editor.save, key, Math.trunc(v))
  })
}

function onFillAll(): void {
  editor.markDirty(() => {
    fillFavorability(editor.save)
  })
}
</script>

<template>
  <div class="r2ira-favorability" :data-ss-rev="editor.rev">
    <p class="r2ira-hint">{{ t('r2ira.favorability.hint') }}</p>
    <el-button type="primary" style="margin-bottom: 12px" @click="onFillAll">
      {{ t('r2ira.favorability.fillAll') }}
    </el-button>
    <el-form label-width="120px" style="max-width: 420px">
      <el-form-item v-for="key in FAVORABILITY_KEYS" :key="key" :label="t(`r2ira.favorability.${key}`)">
        <el-input-number
          :model-value="favorability[key]"
          :min="0"
          :max="FAVORABILITY_MAX_FILL"
          @update:model-value="(v) => change(key, v ?? undefined)"
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped>
.r2ira-hint {
  color: var(--el-text-color-secondary);
  margin: 0 0 12px;
  max-width: 520px;
  line-height: 1.5;
}
</style>