import { bytesEqual } from '@sdk/session'
import type { ParseContext, SerializedFile, SlotBytes, ValidationIssue } from '@sdk/types'
import { decryptSave, encryptSave } from './crypto/tripleDes'
import { advanceSaveTimestamp, readDocument, rebuildPlaintext, validateGems, type Lc2State } from './model/gems'

export type { Lc2State }

function norm(path: string): string {
  return path.replace(/\\/g, '/')
}

function copyBytes(bytes: Uint8Array): Uint8Array {
  return Uint8Array.from(bytes)
}

function pickRoot(files: SlotBytes[], slotId?: string): SlotBytes {
  if (slotId) {
    const exact = files.find((f) => norm(f.relativePath) === slotId)
    if (exact) return exact
  }
  const root = files.find((f) => /^SaveData_[0-3]$/i.test(norm(f.relativePath)))
  return root ?? files[0]!
}

export function parse(files: SlotBytes[], ctx?: ParseContext): Lc2State {
  const root = pickRoot(files, ctx?.slotId)
  const relativePath = norm(root.relativePath)
  const plaintext = decryptSave(root.bytes)
  const doc = readDocument(plaintext)
  const mirrors = files
    .filter((f) => norm(f.relativePath) !== relativePath && bytesEqual(f.bytes, root.bytes))
    .map((f) => norm(f.relativePath))
  return {
    slotId: ctx?.slotId ?? relativePath,
    relativePath,
    mirrors,
    originalBytes: copyBytes(root.bytes),
    plaintext,
    dirty: false,
    ...doc
  }
}

export function serialize(state: Lc2State): SerializedFile[] {
  const rebuilt = state.dirty ? rebuildPlaintext(state) : state.plaintext
  const plain = rebuilt === state.plaintext ? rebuilt : advanceSaveTimestamp(rebuilt)
  const bytes = plain === state.plaintext ? copyBytes(state.originalBytes) : encryptSave(plain)
  return [
    { relativePath: state.relativePath, bytes },
    ...state.mirrors.map((relativePath) => ({ relativePath, bytes: copyBytes(bytes) }))
  ]
}

export function validate(state: Lc2State): ValidationIssue[] {
  return validateGems(state)
}
