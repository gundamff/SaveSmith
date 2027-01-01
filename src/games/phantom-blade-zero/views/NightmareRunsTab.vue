<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { t, translateError } from '@host/i18n'
import { deleteNightmareRunSlots } from '../model/deleteNightmareRuns'
import { isNightmareRunSlotName } from '../model/nightmareRunSlots'
import { usePbzEditor } from './inject'

const editor = usePbzEditor()
const deleting = ref(false)

const nightmareRunNames = computed(() => {
  void editor.rev
  return editor.save.container.slots
    .map(({ entry }) => entry.name)
    .filter(isNightmareRunSlotName)
})

async function confirmDelete(message: string): Promise<boolean> {
  try {
    await ElMessageBox.confirm(message, t('pbz.resources.deleteNightmareTitle'), {
      type: 'warning',
      confirmButtonText: t('pbz.resources.deleteNightmareConfirmButton'),
      cancelButtonText: t('pbz.resources.cancel')
    })
    return true
  } catch {
    return false
  }
}

async function runDelete(options?: { names: readonly string[] }): Promise<void> {
  if (nightmareRunNames.value.length === 0 || deleting.value) return
  deleting.value = true
  try {
    const result = await deleteNightmareRunSlots(editor.save, options)
    editor.markDirty()
    ElMessage.success(
      t('pbz.resources.deleteNightmareDone', String(result.deletedRunNames.length))
    )
  } catch (error) {
    ElMessage.error(translateError(error) || t('pbz.resources.deleteNightmareFailed'))
  } finally {
    deleting.value = false
  }
}

async function onDeleteAll(): Promise<void> {
  if (!(await confirmDelete(t('pbz.resources.deleteNightmareConfirm')))) return
  await runDelete()
}

async function onDeleteOne(name: string): Promise<void> {
  if (!(await confirmDelete(t('pbz.resources.deleteNightmareOneConfirm', name)))) return
  await runDelete({ names: [name] })
}
</script>

<template>
  <div class="pbz-nightmare" :data-ss-rev="editor.rev">
    <el-alert
      type="warning"
      :closable="false"
      show-icon
      :title="t('pbz.resources.deleteNightmareHint')"
    />

    <el-empty
      v-if="nightmareRunNames.length === 0"
      :description="t('pbz.resources.deleteNightmareEmpty')"
    />
    <template v-else>
      <p class="pbz-nightmare__list">
        {{ t('pbz.resources.deleteNightmareSlots', nightmareRunNames.join(', ')) }}
      </p>
      <div class="pbz-nightmare__rows">
        <div v-for="name in nightmareRunNames" :key="name" class="pbz-nightmare__row">
          <span>{{ name }}</span>
          <el-button type="danger" plain :loading="deleting" @click="onDeleteOne(name)">
            {{ t('pbz.resources.deleteNightmareOne') }}
          </el-button>
        </div>
      </div>
      <el-button type="danger" :loading="deleting" @click="onDeleteAll">
        {{ t('pbz.resources.deleteNightmareButton') }}
      </el-button>
    </template>
  </div>
</template>

<style scoped>
.pbz-nightmare {
  display: grid;
  gap: 16px;
  max-width: 640px;
}

.pbz-nightmare__list {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 13px;
  word-break: break-all;
}

.pbz-nightmare__rows {
  display: grid;
  gap: 8px;
}

.pbz-nightmare__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
</style>
