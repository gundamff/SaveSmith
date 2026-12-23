import { locale } from '@host/i18n'
import type { MessageTree } from '@host/i18n/zh'

export const zh: MessageTree = {
  currency: {
    empty: '暂无货币记录',
    cid: 'CID',
    amount: '数量',
    maxAll: '货币拉满',
    maxed: '已将货币拉满'
  },
  items: {
    empty: '暂无堆叠物品',
    cid: 'CID',
    stack: '堆叠',
    add: '添加',
    addCid: '物品 CID',
    addStack: '数量',
    added: '已添加'
  },
  characters: {
    empty: '暂无角色',
    cid: '角色 CID',
    level: '等级',
    exp: '经验',
    ascend: '突破'
  },
  team: {
    empty: '暂无编队',
    page: '页',
    slot: '槽位',
    emptySlot: '空'
  },
  equipment: {
    empty: '暂无装备',
    cid: '装备 CID',
    enchant: '强化',
    exp: '经验',
    lock: '锁定',
    mainStat: '主词条 CID',
    subStat: '副词条 CID'
  },
  cooking: {
    empty: '暂无料理',
    cid: 'CID',
    stack: '堆叠',
    switchKey: '配方 switchKey',
    unlock: '解锁',
    lock: '锁定',
    unlockAll: '配方全开',
    unlocked: '已解锁配方',
    locked: '已锁定配方',
    recipe: '配方',
    known: '已知'
  },
  unlock: {
    titles: '称号',
    titleId: '称号 ID',
    unlock: '解锁',
    lock: '锁定',
    unlocked: '已解锁称号',
    locked: '已锁定称号',
    known: '已获得',
    emptyTitles: '暂无称号目录',
    characters: '角色',
    emptyCharacters: '暂无角色',
    catalogHint: '可提前解锁当前版本已实装的英雄。未实装角色和外观不会写入。',
    karma: '业力',
    emptyKarma: '暂无业力',
    cid: 'CID',
    exp: '经验',
    ascend: '突破',
    transcend: '超限',
    isLock: '锁定'
  },
  cosmetics: {
    empty: '暂无已拥有外观',
    emptyVehicles: '暂无已拥有载具',
    emptyMounts: '暂无坐骑装备',
    costume: '外观',
    vehicle: '载具',
    cid: 'CID',
    equip: '装备角色',
    unequip: '未装备',
    mounts: '坐骑装备',
    character: '角色',
    ownedHint: '仅能装备已拥有的外观与载具，不会插入未购买项'
  },
  world: {
    crewName: '佣兵团名称',
    crewHint: '不能为空、不能含空格，最长 32 字节',
    playHours: '游玩小时',
    playMinutes: '游玩分钟',
    playHint: '按存档内秒数换算。读档界面的时长可能要进一次游戏后才刷新。',
    region: '区域 CID',
    section: '区块 UID',
    posX: 'X',
    posY: 'Y',
    posZ: 'Z'
  }
}

export const en: MessageTree = {
  currency: {
    empty: 'No currency rows',
    cid: 'CID',
    amount: 'Amount',
    maxAll: 'Max currency',
    maxed: 'Currency amounts maxed'
  },
  items: {
    empty: 'No stackable items',
    cid: 'CID',
    stack: 'Stack',
    add: 'Add',
    addCid: 'Item CID',
    addStack: 'Stack',
    added: 'Added'
  },
  characters: {
    empty: 'No characters',
    cid: 'Character CID',
    level: 'Level',
    exp: 'Exp',
    ascend: 'Ascend'
  },
  team: {
    empty: 'No team pages',
    page: 'Page',
    slot: 'Slot',
    emptySlot: 'Empty'
  },
  equipment: {
    empty: 'No equipment',
    cid: 'Gear CID',
    enchant: 'Enchant',
    exp: 'Exp',
    lock: 'Lock',
    mainStat: 'Main stat CID',
    subStat: 'Sub stat CIDs'
  },
  cooking: {
    empty: 'No cooked dishes',
    cid: 'CID',
    stack: 'Stack',
    switchKey: 'Recipe switchKey',
    unlock: 'Unlock',
    lock: 'Lock',
    unlockAll: 'Unlock all recipes',
    unlocked: 'Recipe unlocked',
    locked: 'Recipe locked',
    recipe: 'Recipe',
    known: 'Known'
  },
  unlock: {
    titles: 'Titles',
    titleId: 'Title ID',
    unlock: 'Unlock',
    lock: 'Lock',
    unlocked: 'Title unlocked',
    locked: 'Title locked',
    known: 'Owned',
    emptyTitles: 'No title catalog',
    characters: 'Characters',
    emptyCharacters: 'No characters',
    catalogHint: 'Unlock heroes already in this game version. Unreleased characters and cosmetics are not written.',
    karma: 'Karma',
    emptyKarma: 'No karma rows',
    cid: 'CID',
    exp: 'Exp',
    ascend: 'Ascend',
    transcend: 'Transcend',
    isLock: 'Lock'
  },
  cosmetics: {
    empty: 'No owned costumes',
    emptyVehicles: 'No owned vehicles',
    emptyMounts: 'No mount equipment rows',
    costume: 'Costume',
    vehicle: 'Vehicle',
    cid: 'CID',
    equip: 'Equip on character',
    unequip: 'Unequipped',
    mounts: 'Mount equipment',
    character: 'Character',
    ownedHint: 'Equip owned costumes and vehicles only; unpurchased CIDs are not inserted'
  },
  world: {
    crewName: 'Mercenary Crew name',
    crewHint: 'Required, no spaces, max 32 UTF-8 bytes',
    playHours: 'Play hours',
    playMinutes: 'Play minutes',
    playHint: 'Stored as seconds. The load-menu playtime may refresh after you enter the game once.',
    region: 'Region CID',
    section: 'Section UID',
    posX: 'X',
    posY: 'Y',
    posZ: 'Z'
  }
}

const catalogs: Record<'zh' | 'en', MessageTree> = { zh, en }

function lookup(tree: MessageTree, path: string): string | undefined {
  const parts = path.split('.')
  let cur: string | MessageTree | undefined = tree
  for (const p of parts) {
    if (!cur || typeof cur === 'string') return undefined
    cur = cur[p]
  }
  return typeof cur === 'string' ? cur : undefined
}

/** Game-deep copy; follows host locale, not host t(). */
export function t(key: string, ...args: Array<string | number>): string {
  void locale.value
  const raw = lookup(catalogs[locale.value], key) ?? lookup(catalogs.zh, key) ?? key
  return raw.replace(/\{(\d+)\}/g, (_, i) => String(args[Number(i)] ?? ''))
}
