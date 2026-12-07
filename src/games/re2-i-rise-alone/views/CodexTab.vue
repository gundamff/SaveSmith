<script setup lang="ts">
import { computed } from 'vue'
import { t } from '@host/i18n'
import { setUnlockAllVideo } from '../parse'
import { useRe2IraEditor } from './inject'

const editor = useRe2IraEditor()

const unlockAllVideo = computed(() => {
  void editor.rev
  return editor.save.unlockAllVideo
})

const statusLabel = computed(() =>
  unlockAllVideo.value ? t('r2ira.codex.unlocked') : t('r2ira.codex.locked')
)

function onToggle(enabled: string | number | boolean): void {
  editor.markDirty(() => {
    setUnlockAllVideo(editor.save, Boolean(enabled))
  })
}
</script>

<template>
  <div class="r2ira-codex" :data-ss-rev="editor.rev">
    <p class="r2ira-hint">{{ t('r2ira.codex.hint') }}</p>
    <div class="r2ira-codex-row">
      <span class="r2ira-codex-label">{{ t('r2ira.codex.unlockAll') }}</span>
      <el-switch :model-value="unlockAllVideo" @change="onToggle" />
      <span class="r2ira-codex-status">{{ statusLabel }}</span>
    </div>
  </div>
</template>

<style scoped>
.r2ira-hint {
  color: var(--el-text-color-secondary);
  margin: 0 0 12px;
  max-width: 520px;
  line-height: 1.5;
}
.r2ira-codex-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.r2ira-codex-label {
  font-weight: 500;
}
.r2ira-codex-status {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}
</style>