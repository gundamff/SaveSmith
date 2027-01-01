import { aircraftInfo, WEAPON_ORDER } from './catalog'
import { rebindPatch, type CampaignSavePatch } from './campaignSave'
import { AIRCRAFT_TREE_BIT, PART_FEATURE_BIT } from './features'
import { ancestorTreeNodes, TREE_PART_IDS, TREE_REFERENCE_IDS } from './tree'
import {
  findNamedProp,
  loadCampaignSave,
  readOwnedWeaponsOnSave,
  saveCampaignSave,
  setContainsManyU32OnSave,
  setContainsU32OnSave,
  setOwnedAircraftOnSave,
  setOwnedWeaponOnSave,
  type CampaignSaveFile,
  type OwnedAircraftOptions
} from './ue54'
import { findUInt32ByteMapProperty, readUInt32ByteMap } from './gvas'

const DEFAULT_OWNED_FLAGS = 4

export function readOwnedAircraftIds(bytes: Uint8Array): number[] {
  const field = findUInt32ByteMapProperty(bytes, 'OwnedAircrafts')
  if (!field) return []
  return [...readUInt32ByteMap(bytes, field).keys()]
}

export function readOwnedWeapons(bytes: Uint8Array, planeId: number): string[] {
  return readOwnedWeaponsOnSave(loadCampaignSave(bytes), planeId)
}

export function setContainsU32(
  patch: CampaignSavePatch,
  name: string,
  id: number,
  present: boolean,
  newlyName?: string
): void {
  const sf = loadCampaignSave(patch.bytes)
  setContainsU32OnSave(sf, name, id, present)
  if (newlyName) setContainsU32OnSave(sf, newlyName, id, present)
  rebindPatch(patch, saveCampaignSave(sf))
}

/** Check-all style: one tree rewrite for many IDs (aligns with ac8-save-editor page Unlock All). */
export function setContainsManyU32(
  patch: CampaignSavePatch,
  name: string,
  ids: readonly number[],
  present: boolean,
  newlyName?: string
): void {
  if (ids.length === 0) return
  const sf = loadCampaignSave(patch.bytes)
  setContainsManyU32OnSave(sf, name, ids, present)
  if (newlyName) setContainsManyU32OnSave(sf, newlyName, ids, present)
  rebindPatch(patch, saveCampaignSave(sf))
}

function catalogOpts(id: number, unlockAllSp: boolean): OwnedAircraftOptions {
  const info = aircraftInfo(id)
  return {
    flags: DEFAULT_OWNED_FLAGS,
    category: info?.category ?? '',
    spWeapons: info?.spWeapons ?? [],
    unlockAllSp,
    weaponOrder: WEAPON_ORDER
  }
}

function orFeatureBitsOnSave(sf: CampaignSaveFile, bits: number): void {
  const prop = findNamedProp(sf, 'FeatureFlagMask')
  if (!prop || prop.value.k !== 'int') return
  prop.value.v = BigInt(Number(prop.value.v) | bits)
}

/** Hangar tree stores PlaneID / PartsID. Unlock the node and every ancestor, and own those parts. */
function syncAircraftTreePathOnSave(sf: CampaignSaveFile, planeId: number): void {
  setContainsU32OnSave(sf, 'UnlockedAircraftTreeNodeIDs', planeId, true)
  setContainsU32OnSave(sf, 'NewlyUnlockedAircraftTreeNodeIDs', planeId, true)
  for (const node of ancestorTreeNodes(planeId)) {
    setContainsU32OnSave(sf, 'UnlockedAircraftTreeNodeIDs', node.referenceId, true)
    setContainsU32OnSave(sf, 'NewlyUnlockedAircraftTreeNodeIDs', node.referenceId, true)
    if (node.kind !== 'parts') continue
    setContainsU32OnSave(sf, 'OwnedParts', node.referenceId, true)
    setContainsU32OnSave(sf, 'NewlyOwnedParts', node.referenceId, true)
  }
  orFeatureBitsOnSave(sf, AIRCRAFT_TREE_BIT | PART_FEATURE_BIT)
}

export function setOwnedAircraft(
  patch: CampaignSavePatch,
  id: number,
  owned: boolean,
  unlockAllSp = false
): void {
  const sf = loadCampaignSave(patch.bytes)
  setOwnedAircraftOnSave(sf, id, owned, catalogOpts(id, unlockAllSp))
  if (owned) syncAircraftTreePathOnSave(sf, id)
  rebindPatch(patch, saveCampaignSave(sf))
}

/** Unlock every hangar-tree node, including leaf parts that are not aircraft ancestors. */
export function unlockAircraftTree(patch: CampaignSavePatch): void {
  const sf = loadCampaignSave(patch.bytes)
  setContainsManyU32OnSave(sf, 'UnlockedAircraftTreeNodeIDs', TREE_REFERENCE_IDS, true)
  setContainsManyU32OnSave(sf, 'NewlyUnlockedAircraftTreeNodeIDs', TREE_REFERENCE_IDS, true)
  setContainsManyU32OnSave(sf, 'OwnedParts', TREE_PART_IDS, true)
  setContainsManyU32OnSave(sf, 'NewlyOwnedParts', TREE_PART_IDS, true)
  orFeatureBitsOnSave(sf, AIRCRAFT_TREE_BIT | PART_FEATURE_BIT)
  rebindPatch(patch, saveCampaignSave(sf))
}

export function setOwnedAssaultRecord(patch: CampaignSavePatch, id: number, owned: boolean): void {
  setContainsU32(patch, 'OwnedAssaultRecords', id, owned, 'NewAssaultRecords')
}

export function setOwnedWeapon(
  patch: CampaignSavePatch,
  planeId: number,
  weaponId: string,
  owned: boolean
): void {
  const info = aircraftInfo(planeId)
  const sf = loadCampaignSave(patch.bytes)
  setOwnedWeaponOnSave(sf, planeId, weaponId, owned, info?.category ?? '', WEAPON_ORDER)
  rebindPatch(patch, saveCampaignSave(sf))
}
