export interface SteamCloudWrite {
  appId: number
  accountId: string | null
  fileName: string
  bytes: Uint8Array
}

/** One cloud write per changed slot file. The account id comes from a `digits/SaveData_N` mirror. */
export function planCloudWrites(
  appId: number,
  cloudFileNames: readonly string[],
  changed: Array<{ relativePath: string; bytes: Uint8Array }>,
  sessionFiles: Array<{ relativePath: string }>
): SteamCloudWrite[] {
  const wanted = new Set(cloudFileNames.map((name) => name.toLowerCase()))
  const seen = new Set<string>()
  const out: SteamCloudWrite[] = []
  for (const file of changed) {
    const name = baseName(file.relativePath)
    const key = name.toLowerCase()
    if (!wanted.has(key) || seen.has(key)) continue
    seen.add(key)
    out.push({
      appId,
      accountId: accountFrom(sessionFiles, name),
      fileName: name,
      bytes: file.bytes
    })
  }
  return out
}

function baseName(relativePath: string): string {
  const norm = relativePath.replace(/\\/g, '/')
  const slash = norm.lastIndexOf('/')
  return slash >= 0 ? norm.slice(slash + 1) : norm
}

function accountFrom(files: Array<{ relativePath: string }>, fileName: string): string | null {
  const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const re = new RegExp(`^(\\d+)/${escaped}$`, 'i')
  for (const file of files) {
    const match = re.exec(file.relativePath.replace(/\\/g, '/'))
    if (match) return match[1]!
  }
  return null
}
