import { expandWindowsTemplate, identifySaveDir } from '@sdk/session'
import type { SaveLocator } from '@sdk/types'

const MAX_WILDCARD_RESULTS = 64

/**
 * Expand `*` path segments (one directory level each) by listing the parent.
 * Lets a locator cover per-user folders such as Steam's `userdata\<id>\...`.
 */
async function expandWildcards(
  path: string,
  listDirNames: (dir: string) => Promise<string[]>
): Promise<string[]> {
  const parts = path.split(/[\\/]+/).filter((p) => p.length > 0)
  if (parts.length === 0) return []
  const out: string[] = []
  const walk = async (current: string, remaining: string[]): Promise<void> => {
    if (out.length >= MAX_WILDCARD_RESULTS) return
    if (remaining.length === 0) {
      out.push(current)
      return
    }
    const [head, ...tail] = remaining
    if (head === '*') {
      let names: string[] = []
      try {
        names = await listDirNames(current)
      } catch {
        return
      }
      for (const name of names) await walk(`${current}\\${name}`, tail)
      return
    }
    await walk(`${current}\\${head}`, tail)
  }
  await walk(parts[0]!, parts.slice(1))
  return out
}

/** Templates whose `%VAR%` placeholders are not provided cannot be expanded. */
function hasUnexpandedVar(template: string, env: Record<string, string | undefined>): boolean {
  return [...template.matchAll(/%([^%]+)%/g)].some((m) => !env[m[1]!])
}

export interface ProbeSteamHint {
  steamLibraries?: string[]
  steamAppId?: number
}

function steamRelativeSuffix(template: string): string | null {
  const norm = template.replace(/\//g, '\\')
  const idx = norm.toLowerCase().indexOf('\\steamapps\\')
  if (idx < 0) return null
  return norm.slice(idx + 1)
}

async function libraryHasApp(
  library: string,
  appId: number,
  listDirNames: (dir: string) => Promise<string[]>
): Promise<boolean> {
  try {
    const names = await listDirNames(`${library}\\steamapps`)
    const needle = `appmanifest_${appId}.acf`
    return names.some((name) => name.toLowerCase() === needle)
  } catch {
    return false
  }
}

async function identifyCandidate(
  locator: SaveLocator,
  candidate: string,
  listDirNames: (dir: string) => Promise<string[]>
): Promise<boolean> {
  try {
    const names = await listDirNames(candidate)
    return identifySaveDir(locator, names)
  } catch {
    return false
  }
}

async function probeSteamLibraries(
  locator: SaveLocator,
  listDirNames: (dir: string) => Promise<string[]>,
  hint: ProbeSteamHint
): Promise<string | null> {
  const libraries = hint.steamLibraries ?? []
  if (libraries.length === 0) return null
  const suffixes = [
    ...new Set(
      locator.windowsPathTemplates
        .map((template) => steamRelativeSuffix(template))
        .filter((suffix): suffix is string => Boolean(suffix))
    )
  ]
  if (suffixes.length === 0) return null

  const installed: string[] = []
  const rest: string[] = []
  for (const library of libraries) {
    if (hint.steamAppId && (await libraryHasApp(library, hint.steamAppId, listDirNames))) {
      installed.push(library)
    } else {
      rest.push(library)
    }
  }

  for (const library of [...installed, ...rest]) {
    for (const suffix of suffixes) {
      const dir = `${library}\\${suffix}`
      const candidates = dir.includes('*') ? await expandWildcards(dir, listDirNames) : [dir]
      for (const candidate of candidates) {
        if (await identifyCandidate(locator, candidate, listDirNames)) return candidate
      }
    }
  }
  return null
}

export async function probeModuleSaveDir(
  locator: SaveLocator,
  env: Record<string, string | undefined>,
  listDirNames: (dir: string) => Promise<string[]>,
  steam?: ProbeSteamHint
): Promise<string | null> {
  if (steam) {
    const hit = await probeSteamLibraries(locator, listDirNames, steam)
    if (hit) return hit
  }
  for (const template of locator.windowsPathTemplates) {
    if (hasUnexpandedVar(template, env)) continue
    const dir = expandWindowsTemplate(template, env)
    if (!dir) continue
    const candidates = dir.includes('*') ? await expandWildcards(dir, listDirNames) : [dir]
    for (const candidate of candidates) {
      try {
        const names = await listDirNames(candidate)
        if (identifySaveDir(locator, names)) return candidate
      } catch {
        /* missing path or IO error: try next candidate */
      }
    }
  }
  return null
}

export async function confirmSaveDir(
  locator: SaveLocator,
  dir: string,
  listDirNames: (dir: string) => Promise<string[]>
): Promise<boolean> {
  try {
    const names = await listDirNames(dir)
    return identifySaveDir(locator, names)
  } catch {
    return false
  }
}
