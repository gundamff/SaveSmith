import { describe, expect, it } from 'vitest'
import {
  FAVORABILITY_KEYS,
  FAVORABILITY_MAX_FILL,
  fillAllFavorability,
  projectFavorability,
  writeFavorability
} from '../../src/games/re2-i-rise-alone/model/favorability'

describe('re2ira favorability', () => {
  it('projects missing keys as 0 and upserts', () => {
    const data: Record<string, string> = { property_Property_MMFavorability: '10' }
    const proj = projectFavorability(data)
    expect(proj.MMFavorability).toBe(10)
    expect(proj.BZPFavorability).toBe(0)
    expect(FAVORABILITY_KEYS.length).toBeGreaterThanOrEqual(12)
    writeFavorability(data, 'BZPFavorability', 50)
    expect(data.property_Property_BZPFavorability).toBe('50')
    expect(projectFavorability(data).BZPFavorability).toBe(50)
  })

  it('fillAllFavorability writes max to every whitelist key', () => {
    const data: Record<string, string> = {}
    fillAllFavorability(data)
    for (const k of FAVORABILITY_KEYS) {
      expect(data[`property_Property_${k}`]).toBe(String(FAVORABILITY_MAX_FILL))
    }
  })

  it('rejects non-integer or negative', () => {
    const data: Record<string, string> = {}
    expect(() => writeFavorability(data, 'MMFavorability', -1)).toThrow()
    expect(() => writeFavorability(data, 'MMFavorability', 1.5)).toThrow()
  })
})