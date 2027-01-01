/**
 * Shape and level cap for each gem affix.
 * Derived from GemSkillSheetAsset in the V 1.1.0.1 addressable bundle
 * (PresetData/InscriptionConfigData). The asset itself is not in this repo.
 * Gem#X_024 is a disabled placeholder and is absent on purpose.
 */
import table from './gem-rules.json'

export interface GemRule {
  slot: number
  max: number
}

const rules = table as Record<string, GemRule>

export function gemRule(id: string): GemRule | undefined {
  return rules[id]
}

/** Affix ids that belong on each shape, in catalog order. */
export function catalogBySlot(): Record<number, string[]> {
  const map: Record<number, string[]> = {}
  for (const id of Object.keys(rules)) {
    const slot = rules[id]!.slot
    const list = map[slot] ?? (map[slot] = [])
    list.push(id)
  }
  return map
}

/** Sub affixes ignore stone shape. Hex ids stay off this list. */
export function catalogSubs(): string[] {
  const ids: string[] = []
  for (const id of Object.keys(rules)) {
    if (rules[id]!.slot !== 4) ids.push(id)
  }
  return ids
}
