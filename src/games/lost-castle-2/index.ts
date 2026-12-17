/**
 * Lost Castle 2 (失落城堡 2) GameModule.
 * Cover: Steam store header (App 2445690), 460×215. © Hunter Studio. Unofficial.
 */
import type { GameModule } from '@sdk/types'
import { actions, applyAction } from './actions'
import { locate } from './locate'
import { parse, serialize, validate, type Lc2State } from './parse'
import { listSlots } from './slots'
import { lostCastle2Views } from './views'

export type { Lc2State }

const coverUrl = new URL('./cover.jpg', import.meta.url).href

export const lostCastle2Module: GameModule<Lc2State> = {
  id: 'lost-castle-2',
  catalog: {
    name: { zh: '失落城堡 2', en: 'Lost Castle 2' },
    cover: coverUrl,
    rightsHolder: 'Hunter Studio',
    developer: 'Hunter Studio',
    publisher: 'Hunter Studio',
    steamAppId: 2445690,
    summary: {
      zh: '非官方存档修改器：编辑灵魂石的词条、等级和形状，可新增、删除、一键拉满。等级按游戏实际保留的上限（六边 1，其余 5）。请先退出游戏。保存时会把同一份档写入 Steam 云缓存。',
      en: 'Unofficial save editor for soul stones: affixes, level, shape, add, delete, and max levels. Levels use the cap the game keeps (hexagons 1, everything else 5). Quit the game first. Saving also writes the Steam cloud cache.'
    }
  },
  locate,
  cloudFileNames: ['SaveData_0', 'SaveData_1', 'SaveData_2', 'SaveData_3'],
  listSlots,
  parse,
  serialize,
  validate,
  actions,
  applyAction,
  views: lostCastle2Views
}
