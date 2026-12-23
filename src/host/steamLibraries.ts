import { invoke } from '@tauri-apps/api/core'

export interface SteamLibraryIndex {
  steamPath: string | null
  libraryFoldersVdf: string | null
}

/** Parse `"path"` entries from Steam `libraryfolders.vdf`. */
export function parseLibraryFolderPaths(vdf: string): string[] {
  const out: string[] = []
  const re = /"path"\s+"([^"]+)"/g
  let match: RegExpExecArray | null
  while ((match = re.exec(vdf))) {
    const path = match[1]!.replace(/\\\\/g, '\\').replace(/\//g, '\\')
    if (path && !out.includes(path)) out.push(path)
  }
  return out
}

export function mergeSteamLibraryRoots(index: SteamLibraryIndex): string[] {
  const out: string[] = []
  const add = (path: string | null | undefined) => {
    if (!path) return
    const normalized = path.replace(/\//g, '\\').replace(/\\+$/, '')
    if (normalized && !out.some((item) => item.toLowerCase() === normalized.toLowerCase())) {
      out.push(normalized)
    }
  }
  add(index.steamPath)
  for (const path of parseLibraryFolderPaths(index.libraryFoldersVdf ?? '')) add(path)
  return out
}

export async function listSteamLibraries(): Promise<string[]> {
  try {
    const index = await invoke<SteamLibraryIndex>('list_steam_libraries')
    return mergeSteamLibraryRoots(index)
  } catch {
    return []
  }
}
