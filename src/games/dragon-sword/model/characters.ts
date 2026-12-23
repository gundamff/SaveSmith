/**
 * Character catalog helpers.
 *
 * New tb_character rows are inserted only for the live playable roster.
 * NPC / unused / form CIDs, CHARACTER item CIDs (111xxxx), and costumes stay out.
 *
 * Playable CIDs come from GameItemData CHARACTER.Value1 plus the owned roster on
 * a real slot save. As of patch 1.2 that roster is 23 heroes.
 */
import charactersJson from '../catalog/characters.json'

export interface CharacterDef {
  characterCid: number
  name: { zh: string; en: string }
  earnable?: boolean
}

export const characterCatalog: CharacterDef[] = charactersJson as CharacterDef[]

/** Live playable tb_character CIDs. Keep in CID order. */
export const PLAYABLE_CHARACTER_CIDS: readonly number[] = [
  10001, 10002, 10003, 10004, 10005, 10006, 10007, 10008, 10011, 10014, 10015, 10016, 10017, 10019,
  10020, 10022, 10028, 10029, 10030, 10032, 10033, 10036, 10037
]

const playable = new Set(PLAYABLE_CHARACTER_CIDS)

export function isEarnableCharacter(cid: number): boolean {
  return playable.has(cid)
}
