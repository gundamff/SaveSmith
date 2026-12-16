import { bytesEqual } from '@sdk/session'
import type { ListedFile, ListedFiles, SlotInfo } from '@sdk/types'
import { decryptSave } from './crypto/tripleDes'
import { SLOT_FILES_LIST } from './locate'
import { readHeader } from './model/gems'

function norm(path: string): string {
  return path.replace(/\\/g, '/')
}

function findFile(files: ListedFile[], relativePath: string): ListedFile | undefined {
  const want = norm(relativePath).toLowerCase()
  return files.find((f) => norm(f.relativePath).toLowerCase() === want)
}

export function listSlots(listed: ListedFiles): SlotInfo[] {
  const out: SlotInfo[] = []
  for (const name of SLOT_FILES_LIST) {
    const root = findFile(listed.files, name)
    if (!root || root.bytes === null) continue
    if (root.bytes.length === 0) {
      out.push({ id: name, exists: true, readable: false, title: name, sessionFiles: [name] })
      continue
    }
    const mirrors = listed.files.filter((f) => {
      if (!f.bytes || f.bytes.length === 0) return false
      if (!new RegExp(`^\\d+/${name}$`, 'i').test(norm(f.relativePath))) return false
      return bytesEqual(f.bytes, root.bytes!)
    })
    const sessionFiles = [norm(root.relativePath), ...mirrors.map((f) => norm(f.relativePath))]
    try {
      const header = readHeader(decryptSave(root.bytes))
      out.push({
        id: name,
        exists: true,
        readable: true,
        title: header.title || name,
        sessionFiles
      })
    } catch {
      out.push({ id: name, exists: true, readable: false, title: name, sessionFiles: [name] })
    }
  }
  return out
}
