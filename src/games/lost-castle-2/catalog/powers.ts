/**
 * Gem affix names and effect text derived from the game's PowerLoc tables.
 * The localization files themselves are not part of this repo.
 * Effect text keeps the game's wording. Icon tags are replaced with short words.
 * `<arg>` is the number the game fills in from the stone's level, shown here as ….
 */
import blurbs from './gem-blurbs.json'
import table from './gem-names.json'

export type GemName = { zh: string; en: string }

const names = table as Record<string, GemName>
const intros = blurbs as Record<string, GemName>

const WORDS: Record<string, GemName> = {
  HP_Icon: { zh: '生命', en: 'HP' },
  MP_Icon: { zh: '法力', en: 'MP' },
  Atk_Icon: { zh: '攻击', en: 'Attack' },
  Def_Icon: { zh: '防御', en: 'Defense' },
  Spd_Icon: { zh: '移速', en: 'Move speed' },
  MaxHP_Icon: { zh: '最大生命', en: 'Max HP' },
  MaxMP_Icon: { zh: '最大法力', en: 'Max MP' },
  Crit_Icon: { zh: '暴击率', en: 'Crit chance' },
  CritDmg_Icon: { zh: '暴击伤害', en: 'Crit damage' },
  SkillAtk_Icon: { zh: '技能攻击', en: 'Skill attack' },
  LifePotion: { zh: '药剂', en: 'potion' },
  BaseCtrl_DirectAtk: { zh: '直接攻击', en: 'direct attack' },
  BaseCtrl_Dodge: { zh: '闪避', en: 'dodge' },
  BaseCtrl_Attack: { zh: '普通攻击', en: 'attack' },
  BaseCtrl_SPAction: { zh: '特殊动作', en: 'special action' },
  Room: { zh: '房间', en: 'room' },
  Defeat: { zh: '击败敌人', en: 'defeating an enemy' },
  Defeat_IconOnly: { zh: '击败', en: 'defeat' },
  Staff_SP: { zh: '法杖能量', en: 'staff energy' },
  Staff_BurstValue: { zh: '法术爆发', en: 'staff burst' },
  SHW_BlockPoint: { zh: '格挡值', en: 'block' },
  SHW_Block: { zh: '格挡', en: 'block' },
  SHW_ShieldBreak: { zh: '破盾', en: 'shield break' },
  Gun_Bullet: { zh: '弹药', en: 'ammo' },
  GUN_Heat: { zh: '热量', en: 'heat' },
  KA_EnergyValue: { zh: '剑气', en: 'blade energy' },
  KA_Attack_ChargeB: { zh: '蓄力斩', en: 'charged slash' },
  FD_SteamValue: { zh: '蒸汽', en: 'steam' },
  FD_Attack_B: { zh: '钻击', en: 'drill attack' },
  FD_MaintainMod: { zh: '维持', en: 'maintain' },
  FD_OverheadMod: { zh: '上挑', en: 'overhead' },
  FT_InspiredStrike: { zh: '激励打击', en: 'inspired strike' },
  FT_InspiredState: { zh: '激励', en: 'inspired' },
  FT_Energy: { zh: '斗气', en: 'fight energy' },
  FT_Throw: { zh: '投掷', en: 'throw' },
  PL_Energy: { zh: '幽能', en: 'phantom energy' },
  PL_Phantom: { zh: '幽影', en: 'phantom' },
  RedHp: { zh: '已损失生命', en: 'lost HP' },
  TempShield: { zh: '临时护盾', en: 'temp shield' },
  ThrowAtk_Icon: { zh: '投掷攻击', en: 'throw attack' },
  Throw_Icon: { zh: '投掷', en: 'throw' },
  WeaponSkill: { zh: '武器技能', en: 'weapon skill' },
  WeaponSkill_Icon: { zh: '武器技能', en: 'weapon skill' },
  Crystal: { zh: '水晶', en: 'crystal' },
  Iron: { zh: '黑铁', en: 'iron' },
  PassiveProps: { zh: '被动', en: 'passive' },
  PassivePropsClassification_BeAttacked: { zh: '受击被动', en: 'on-hit passive' },
  Common_ActiveProps: { zh: '主动道具', en: 'active item' },
  CreatureRaceType_Phantom: { zh: '幽影', en: 'phantom' },
  CreatureRaceType_SummonCreature_Icon: { zh: '召唤物', en: 'summon' },
  ComboLastAtk: { zh: '连段收招', en: 'combo finisher' },
  CritTrigger: { zh: '暴击', en: 'crit' },
  Attr_Fire: { zh: '火属性', en: 'fire' },
  Bow_AtkA: { zh: '弓普攻', en: 'bow attack' },
  Bow_AtkB: { zh: '弓重击', en: 'bow heavy' },
  Bow_AtkSP: { zh: '弓特殊攻击', en: 'bow special' },
  Bow_SPValue: { zh: '弓能量', en: 'bow energy' },
  DB_Adrenaline: { zh: '肾上腺素', en: 'adrenaline' },
  Debuff_Burn: { zh: '灼烧', en: 'burn' },
  Debuff_Electric: { zh: '感电', en: 'shock' },
  Debuff_Frozen: { zh: '冰冻', en: 'freeze' },
  Debuff_Poison: { zh: '中毒', en: 'poison' },
  THW_Charge: { zh: '蓄力', en: 'charge' },
  THW_ChargeAtk: { zh: '蓄力攻击', en: 'charge attack' },
  THW_ChargeAttack_A: { zh: '蓄力攻击·甲', en: 'charge attack A' },
  THW_ChargeAttack_B: { zh: '蓄力攻击·乙', en: 'charge attack B' },
  THW_ChargeAttack_C: { zh: '蓄力攻击·丙', en: 'charge attack C' },
  THW_ChargeValue: { zh: '蓄力值', en: 'charge' },
  AllElementDmgBoost: { zh: '全元素伤害', en: 'all elemental damage' },
  Shield: { zh: '护盾', en: 'shield' },
  'sprite:UI_Text_WeaponTHW': { zh: '重剑', en: 'heavy sword' },
  'sprite:UI_Text_WeaponDB': { zh: '双刃', en: 'dual blades' },
  'sprite:UI_Text_WeaponKA': { zh: '太刀', en: 'katana' },
  'sprite:UI_Text_WeaponGun': { zh: '火枪', en: 'gun' },
  'sprite:UI_Text_WeaponBow': { zh: '弓', en: 'bow' },
  'sprite:UI_Text_WeaponSTAFF': { zh: '法杖', en: 'staff' },
  'sprite:UI_Text_WeaponSHW': { zh: '剑盾', en: 'sword and shield' },
  'sprite:UI_Text_WeaponPL': { zh: '提灯', en: 'lantern' },
  'sprite:UI_Text_WeaponDRILL': { zh: '钻头', en: 'drill' },
  'sprite:UI_Text_Potion': { zh: '', en: '' },
  'sprite:UI_Text_Right': { zh: '→', en: '→' },
  'sprite:UI_Text_BOWins_B': { zh: '弓', en: 'bow' },
  'sprite:UI_Text_GUNins_A': { zh: '火枪', en: 'gun' },
  'sprite:UI_Text_GUNins_B': { zh: '火枪', en: 'gun' },
  'sprite:UI_Text_KAins_A': { zh: '太刀', en: 'katana' },
  'sprite:UI_Text_SHWins_A': { zh: '剑盾', en: 'sword and shield' },
  'sprite:UI_Text_SHWins_B': { zh: '剑盾', en: 'sword and shield' },
  'sprite:UI_Text_RedPowerSlash': { zh: '赤色斩击', en: 'red slash' },
  'sprite:UI_Text_BluePowerBullet': { zh: '蓝色弹', en: 'blue shot' },
  'sprite:UI_Text_GreenPowerQuake': { zh: '绿色震击', en: 'green quake' },
  'key:HardAttack': { zh: '重击', en: 'heavy attack' }
}

function word(key: string, lang: 'zh' | 'en'): string {
  const row = WORDS[key]
  if (!row) return ''
  return row[lang]
}

function cleanIntro(raw: string, lang: 'zh' | 'en'): string {
  let text = raw.replace(/<\/?color[^>]*>/gi, '')
  text = text.replace(/<arg\s+index=\d+>/gi, '…')
  text = text.replace(/<uniform\s+power\s+id=([^>]+)>/gi, (_, id: string) => word(id, lang))
  text = text.replace(/<uniform\s+id=([^>]+)>/gi, (_, id: string) => word(id, lang))
  text = text.replace(/<sprite\s+name=([^>]+)>/gi, (_, id: string) => word(`sprite:${id}`, lang))
  text = text.replace(/<sprite\s+key=([^>]+)>/gi, (_, id: string) => word(`key:${id}`, lang))
  return text.replace(/\s+/g, ' ').trim()
}

export function gemName(id: string, lang: 'zh' | 'en'): string {
  const row = names[id]
  if (!row) return id
  return row[lang] || row.zh || id
}

export function gemBlurb(id: string, lang: 'zh' | 'en'): string {
  const row = intros[id]
  if (!row) return ''
  const raw = row[lang] || row.zh || ''
  return cleanIntro(raw, lang)
}

export function affixLabel(id: string, lang: 'zh' | 'en'): string {
  const name = gemName(id, lang)
  const blurb = gemBlurb(id, lang)
  return blurb ? `${name} — ${blurb}` : name
}
