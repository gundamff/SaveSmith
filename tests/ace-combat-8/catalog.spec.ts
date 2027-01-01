import { describe, expect, it } from 'vitest'
import {
  aircraftInfo,
  aircraftLabel,
  skipAircraftBulkUnlock,
  CATALOG_AIRCRAFT,
  CATALOG_ASSAULT,
  CATALOG_EMBLEMS,
  CATALOG_MISSIONS,
  CATALOG_SKINS,
  assaultLabel,
  missionLabel,
  WEAPON_ORDER
} from '../../src/games/ace-combat-8/model/catalog'

describe('ace-combat-8 catalog names', () => {
  it('has named aircraft / skins / emblems / missions from extracted assets', () => {
    expect(CATALOG_AIRCRAFT).toHaveLength(37)
    expect(aircraftLabel(1010)).toContain('A-10C')
    expect(aircraftLabel(37010)).toContain('Su-30SM')
    expect(aircraftInfo(37010)?.spWeapons).toEqual([
      'ELiveWeaponID::WID_8aam',
      'ELiveWeaponID::WID_hpaa',
      'ELiveWeaponID::WID_lasm'
    ])
    expect(aircraftInfo(37010)?.missionOnly).toBe(false)
    expect(CATALOG_SKINS.length).toBe(951)
    expect(CATALOG_SKINS.some((s) => s.id === 137301001 && s.name.includes('Legendary'))).toBe(true)
    expect(CATALOG_EMBLEMS.length).toBe(342)
    expect(CATALOG_MISSIONS).toHaveLength(31)
    expect(missionLabel(1)).toContain('Wings of Theve')
    expect(CATALOG_ASSAULT).toHaveLength(83)
    expect(assaultLabel(49)).toBe('Acrobates')
  })

  it('includes SP weapon slots and loaner flags aligned with ac8-save-editor', () => {
    expect(WEAPON_ORDER.length).toBeGreaterThan(10)
    const adfx = aircraftInfo(38010)
    expect(adfx?.spWeapons?.[0]).toBe('ELiveWeaponID::WID_mpbm')
    expect(adfx?.missionOnly).toBe(false)
    expect(aircraftInfo(10024010)?.missionOnly).toBe(true)
  })

  it('keeps entitlement aircraft out of bulk unlock unless already owned', () => {
    expect(aircraftInfo(10034010)?.entitlement).toBe(true)
    expect(aircraftInfo(37010)?.entitlement).toBe(true)
    expect(aircraftInfo(38010)?.entitlement).toBe(true)
    expect(aircraftInfo(1010)?.entitlement).toBeFalsy()
    expect(skipAircraftBulkUnlock(37010, false)).toBe(true)
    expect(skipAircraftBulkUnlock(38010, false)).toBe(true)
    expect(skipAircraftBulkUnlock(10034010, false)).toBe(true)
    expect(skipAircraftBulkUnlock(37010, true)).toBe(false)
    expect(skipAircraftBulkUnlock(10024010, false)).toBe(true)
    expect(skipAircraftBulkUnlock(1010, false)).toBe(false)
  })
})
