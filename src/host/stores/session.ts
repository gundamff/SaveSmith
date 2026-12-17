import { defineStore } from 'pinia'
import { markRaw, nextTick, ref, shallowRef, triggerRef } from 'vue'
import { ModuleError } from '@sdk/error'
import { assertSerializeSane, changedFiles, matchSlotFilePatterns } from '@sdk/session'
import type { GameModule, ListedFile, SlotBytes, SlotInfo, ValidationIssue } from '@sdk/types'
import { translateError } from '../i18n'
import { touchLibraryRecent } from '../libraryOrder'
import { logError, logEvent } from '../logger'
import { planCloudWrites, type SteamCloudWrite } from '../steamCloud'
import {
  deleteBackup,
  listBackups,
  listDirNames,
  listRelativeFilePaths,
  readFileBytes,
  restoreBackup,
  writeAtomic,
  writeSteamCloud,
  type BackupInfoDto
} from '../tauri'

export interface SessionBackup extends BackupInfoDto {
  relativePath: string
}

export interface SessionIo {
  listDirNames(dir: string): Promise<string[]>
  readFileBytes(dir: string, relativePath: string): Promise<Uint8Array>
  writeAtomic(dir: string, relativePath: string, bytes: Uint8Array): Promise<string>
  listBackups(dir: string, relativePath: string): Promise<BackupInfoDto[]>
  restoreBackup(dir: string, relativePath: string, name: string): Promise<void>
  deleteBackup(dir: string, name: string): Promise<void>
  listRelativeFilePaths?(dir: string, maxDepth?: number): Promise<string[]>
  writeSteamCloud?(input: SteamCloudWrite): Promise<{ written: boolean; detail: string }>
}

export type SaveOutcome =
  | { kind: 'saved'; fileCount: number; at: number; cloud: 'written' | 'missing' | 'skipped' }
  | { kind: 'noChanges'; at: number }
  | { kind: 'invalid'; issues: ValidationIssue[]; at: number }
  | { kind: 'failed'; at: number }

export interface SessionErrorDetail {
  message: string
  stack: string | null
  at: number
}

const defaultIo: SessionIo = {
  listDirNames,
  readFileBytes,
  writeAtomic,
  writeSteamCloud,
  listBackups,
  restoreBackup,
  deleteBackup,
  listRelativeFilePaths
}

let sessionIo: SessionIo = defaultIo

export function setSessionIo(next: SessionIo): void {
  sessionIo = next
}

export function resetSessionIo(): void {
  sessionIo = defaultIo
}

function wrapState(value: unknown): unknown {
  if (value !== null && typeof value === 'object') return markRaw(value as object)
  return value
}

async function readIdentifyFiles(dir: string, names: string[], identifyAnyOf: string[]): Promise<ListedFile[]> {
  const present = new Set(names.map((n) => n.toLowerCase()))
  const out: ListedFile[] = []
  const seen = new Set<string>()
  for (const relativePath of identifyAnyOf) {
    if (!relativePath || seen.has(relativePath.toLowerCase())) continue
    seen.add(relativePath.toLowerCase())
    if (!present.has(relativePath.toLowerCase())) {
      out.push({ relativePath, bytes: null })
      continue
    }
    try {
      const bytes = await sessionIo.readFileBytes(dir, relativePath)
      out.push({ relativePath, bytes })
    } catch {
      out.push({ relativePath, bytes: null })
    }
  }
  return out
}

async function writeCloudCache(
  mod: GameModule,
  changed: Array<{ relativePath: string; bytes: Uint8Array }>,
  sessionFiles: Array<{ relativePath: string }>
): Promise<'written' | 'missing' | 'skipped'> {
  const names = mod.cloudFileNames
  const appId = mod.catalog.steamAppId
  if (!names?.length || !appId || !sessionIo.writeSteamCloud) return 'skipped'
  const plans = planCloudWrites(appId, names, changed, sessionFiles)
  if (plans.length === 0) return 'skipped'
  let missed = 0
  for (const plan of plans) {
    try {
      const result = await sessionIo.writeSteamCloud(plan)
      logEvent(
        'info',
        `steam cloud ${result.written ? 'written' : result.detail} file=${plan.fileName} account=${plan.accountId ?? '-'}`
      )
      if (!result.written) missed++
    } catch (e) {
      missed++
      logError(`steam cloud cache write failed file=${plan.fileName}`, e)
    }
  }
  return missed === 0 ? 'written' : 'missing'
}

export const useSessionStore = defineStore('session', () => {
  const game = shallowRef<GameModule | null>(null)
  const saveDir = ref('')
  const slots = ref<SlotInfo[]>([])
  const currentSlotId = ref<string | null>(null)
  const state = shallowRef<unknown | null>(null)
  const original = ref<SlotBytes[]>([])
  const dirty = ref(false)
  const backups = ref<SessionBackup[]>([])
  const loadError = ref<string | null>(null)
  /** Result of the most recent save attempt, consumed by the editor for user feedback. */
  const lastSave = ref<SaveOutcome | null>(null)
  /** Most recent save/load failure, used by the error dialog and diagnostics. */
  const lastError = ref<SessionErrorDetail | null>(null)
  /** Bumps on each in-place edit so markRaw save trees still force view re-render. */
  const revision = ref(0)
  /** True while parse/save/restore is in flight — host shows a blocking overlay. */
  const busy = ref(false)
  const busyMessageKey = ref<'editor.busyParse' | 'editor.busySave' | null>(null)

  async function withBusy<T>(
    messageKey: 'editor.busyParse' | 'editor.busySave',
    fn: () => Promise<T>
  ): Promise<T> {
    busy.value = true
    busyMessageKey.value = messageKey
    try {
      // Let the editor overlay paint before CPU-heavy parse/serialize blocks the main thread.
      await nextTick()
      await new Promise<void>((resolve) => {
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => resolve())
        } else {
          setTimeout(resolve, 0)
        }
      })
      return await fn()
    } finally {
      busy.value = false
      busyMessageKey.value = null
    }
  }

  function clearDraft(): void {
    currentSlotId.value = null
    state.value = null
    original.value = []
    dirty.value = false
    backups.value = []
    loadError.value = null
    lastSave.value = null
    lastError.value = null
    revision.value = 0
  }

  async function refreshSlots(): Promise<void> {
    const mod = game.value
    const dir = saveDir.value
    if (!mod || !dir) {
      slots.value = []
      return
    }
    let names: string[]
    try {
      names = await sessionIo.listDirNames(dir)
    } catch (e) {
      loadError.value = translateError(e)
      logError(`refresh slots failed: list dir ${dir}`, e)
      slots.value = []
      return
    }
    const files = await readIdentifyFiles(dir, names, mod.locate.identifyAnyOf)
    const patterns = mod.locate.slotFilePatterns
    if (patterns?.length && sessionIo.listRelativeFilePaths) {
      try {
        const all = await sessionIo.listRelativeFilePaths(dir, 6)
        const matched = matchSlotFilePatterns(all, patterns)
        const existing = new Set(files.map((f) => f.relativePath.toLowerCase()))
        for (const relativePath of matched) {
          if (existing.has(relativePath.toLowerCase())) continue
          existing.add(relativePath.toLowerCase())
          try {
            const bytes = await sessionIo.readFileBytes(dir, relativePath)
            files.push({ relativePath, bytes })
          } catch {
            files.push({ relativePath, bytes: null })
          }
        }
      } catch (e) {
        loadError.value = translateError(e)
        logError(`refresh slots failed: scan ${dir}`, e)
        slots.value = []
        return
      }
    }
    slots.value = mod.listSlots({ dir, files })
  }

  async function refreshBackups(sessionFiles: string[]): Promise<void> {
    const dir = saveDir.value
    const merged: SessionBackup[] = []
    for (const relativePath of sessionFiles) {
      try {
        const list = await sessionIo.listBackups(dir, relativePath)
        for (const item of list) {
          merged.push({ ...item, relativePath })
        }
      } catch {
        /* keep other files' backups */
      }
    }
    merged.sort((a, b) => b.mtimeMs - a.mtimeMs)
    backups.value = merged
  }

  async function openGame(mod: GameModule, dir: string): Promise<void> {
    game.value = markRaw(mod)
    saveDir.value = dir
    clearDraft()
    touchLibraryRecent(mod.id)
    logEvent('info', `open game id=${mod.id} name=${mod.catalog.name.zh} dir=${dir}`)
    await refreshSlots()
  }

  async function loadSlot(slotId: string): Promise<void> {
    const mod = game.value
    const dir = saveDir.value
    const slot = slots.value.find((s) => s.id === slotId)
    if (!mod || !dir || !slot) {
      loadError.value = slotId
      logEvent(
        'warn',
        `load slot failed: slot=${slotId} not found game=${mod?.id ?? '-'} dir=${dir || '-'}`
      )
      return
    }
    await withBusy('editor.busyParse', async () => {
      const files: SlotBytes[] = []
      for (const relativePath of slot.sessionFiles) {
        try {
          const bytes = await sessionIo.readFileBytes(dir, relativePath)
          if (!bytes || bytes.length === 0) continue
          files.push({ relativePath, bytes })
        } catch {
          /* optional / unreadable session file — skip */
        }
      }
      if (files.length === 0) {
        loadError.value = slot.sessionFiles[0] ?? slotId
        logEvent(
          'warn',
          `load slot failed: no readable session files slot=${slotId} files=${slot.sessionFiles.join(',')}`
        )
        return
      }
      try {
        const parsed = wrapState(await mod.parse(files, { slotId }))
        currentSlotId.value = slotId
        state.value = parsed
        original.value = files
        dirty.value = false
        loadError.value = null
        revision.value = 0
        triggerRef(state)
        await refreshBackups(slot.sessionFiles)
      } catch (e) {
        loadError.value = translateError(e)
        logError(`load slot failed: parse error slot=${slotId}`, e)
      }
    })
  }

  function runAction(id: string, payload?: unknown): void {
    const mod = game.value
    if (!mod || state.value == null) return
    state.value = wrapState(mod.applyAction(state.value, id, payload))
    dirty.value = true
    revision.value++
    triggerRef(state)
  }

  function mutate(mutator: (s: unknown) => unknown): void {
    if (state.value == null) return
    state.value = wrapState(mutator(state.value))
    dirty.value = true
    revision.value++
    triggerRef(state)
  }

  async function save(): Promise<ValidationIssue[]> {
    const mod = game.value
    if (!mod || state.value == null) return []
    const slot = currentSlotId.value ?? '-'
    const startedAt = Date.now()
    logEvent('info', `save start game=${mod.id} slot=${slot} dir=${saveDir.value}`)
    return withBusy('editor.busySave', async () => {
      try {
        const issues = mod.validate(state.value)
        if (issues.length) {
          const at = Date.now()
          const message = issues
            .map((issue) => translateError(new ModuleError(issue.code, issue.args)))
            .join('\n')
          lastSave.value = { kind: 'invalid', issues, at }
          lastError.value = { message, stack: null, at }
          logEvent(
            'warn',
            `save validation failed game=${mod.id} slot=${slot}: ${message.replace(/\r?\n/g, ' | ')}`
          )
          return issues
        }

        const next = await mod.serialize(state.value)
        assertSerializeSane(next)
        const committedFiles: SlotBytes[] = next.map((file) => ({
          relativePath: file.relativePath,
          bytes: new Uint8Array(file.bytes)
        }))
        const ctx = currentSlotId.value ? { slotId: currentSlotId.value } : undefined
        const committedState = wrapState(await mod.parse(committedFiles, ctx))
        const changed = changedFiles(original.value, next)

        if (changed.length === 0) {
          state.value = committedState
          original.value = committedFiles.map((file) => ({
            relativePath: file.relativePath,
            bytes: file.bytes
          }))
          dirty.value = false
          revision.value++
          triggerRef(state)
          lastSave.value = { kind: 'noChanges', at: Date.now() }
          lastError.value = null
          logEvent('info', `save skipped: no changes game=${mod.id} slot=${slot}`)
          return []
        }

        for (const file of changed) {
          try {
            await sessionIo.writeAtomic(saveDir.value, file.relativePath, file.bytes)
          } catch (e) {
            logError(`write_atomic failed path=${file.relativePath}`, e)
            throw e
          }
        }

        const cloud = await writeCloudCache(mod, changed, next)
        state.value = committedState
        original.value = committedFiles.map((file) => ({
          relativePath: file.relativePath,
          bytes: file.bytes
        }))
        dirty.value = false
        revision.value++
        triggerRef(state)
        const sessionFiles =
          slots.value.find((s) => s.id === currentSlotId.value)?.sessionFiles ??
          next.map((f) => f.relativePath)
        await refreshBackups(sessionFiles)
        await refreshSlots()
        lastSave.value = { kind: 'saved', fileCount: changed.length, cloud, at: Date.now() }
        lastError.value = null
        logEvent(
          'info',
          `save success game=${mod.id} slot=${slot} files=${changed.length} durationMs=${Date.now() - startedAt}`
        )
        return []
      } catch (e) {
        const at = Date.now()
        lastSave.value = { kind: 'failed', at }
        lastError.value = {
          message: translateError(e),
          stack: e instanceof Error ? e.stack?.trim() ?? null : null,
          at
        }
        logError(`save failed game=${mod.id} slot=${slot}`, e)
        throw e
      }
    })
  }

  async function restore(relativePath: string, backupName: string): Promise<void> {
    const slotId = currentSlotId.value
    await withBusy('editor.busyParse', async () => {
      await sessionIo.restoreBackup(saveDir.value, relativePath, backupName)
    })
    if (slotId) await loadSlot(slotId)
  }

  async function removeBackup(relativePath: string, backupName: string): Promise<void> {
    await sessionIo.deleteBackup(saveDir.value, backupName)
    const sessionFiles =
      slots.value.find((s) => s.id === currentSlotId.value)?.sessionFiles ??
      original.value.map((f) => f.relativePath)
    await refreshBackups(sessionFiles.length ? sessionFiles : [relativePath])
  }

  function goLibrary(): void {
    game.value = null
    saveDir.value = ''
    slots.value = []
    clearDraft()
  }

  return {
    game,
    saveDir,
    slots,
    currentSlotId,
    state,
    original,
    dirty,
    backups,
    loadError,
    lastSave,
    lastError,
    revision,
    busy,
    busyMessageKey,
    openGame,
    loadSlot,
    runAction,
    mutate,
    save,
    restore,
    removeBackup,
    goLibrary
  }
})
