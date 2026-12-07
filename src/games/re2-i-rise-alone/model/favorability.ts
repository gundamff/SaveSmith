import { ModuleError } from '@sdk/error'

export const FAVORABILITY_KEYS = [
  'MMFavorability',
  'BZPFavorability',
  'LBNFavorability',
  'LQTFavorability',
  'XFPFavorability',
  'XXGFavorability',
  'WDLYFavorability',
  'ZXSNFavorability',
  'DBNFavorability',
  'MSFavorability',
  'PZFavorability',
  'XJMFavorability',
  'LJFavorability',
  'NAMFavorability'
] as const
export type FavorabilityKey = (typeof FAVORABILITY_KEYS)[number]

export const FAVORABILITY_MAX_FILL = 999

export function dataKeyFavor(k: FavorabilityKey): string {
  return `property_Property_${k}`
}

export function projectFavorability(data: Record<string, string>): Record<FavorabilityKey, number> {
  const out = {} as Record<FavorabilityKey, number>
  for (const k of FAVORABILITY_KEYS) {
    const raw = data[dataKeyFavor(k)]
    out[k] = raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : 0
  }
  return out
}

export function writeFavorability(
  data: Record<string, string>,
  key: FavorabilityKey,
  value: number
): void {
  if (!Number.isInteger(value) || value < 0) throw new ModuleError('INVALID_FORMAT', [key])
  data[dataKeyFavor(key)] = String(value)
}

export function fillAllFavorability(
  data: Record<string, string>,
  value: number = FAVORABILITY_MAX_FILL
): void {
  for (const k of FAVORABILITY_KEYS) writeFavorability(data, k, value)
}