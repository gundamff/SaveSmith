import type { SaveLocator } from '@sdk/types'

const SLOT_FILES = ['SaveData_0', 'SaveData_1', 'SaveData_2', 'SaveData_3'] as const

export const SLOT_FILES_LIST: readonly string[] = SLOT_FILES

export const locate: SaveLocator = {
  windowsPathTemplates: [
    '%USERPROFILE%\\AppData\\LocalLow\\HunterStudio\\LostCastle2\\DataFile\\GameData'
  ],
  identifyAnyOf: [...SLOT_FILES],
  slotFilePatterns: [...SLOT_FILES, ...SLOT_FILES.map((name) => `*/${name}`)]
}
