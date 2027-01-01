# 失落城堡 2

[**中文**](lost-castle-2.md) | [English](lost-castle-2.en.md)

非官方存档修改说明。权利人 **Hunter Studio**（Steam AppID [2445690](https://store.steampowered.com/app/2445690/)）。与官方无关联。游戏库封面取自 Steam 商店头图，版权归 Hunter Studio。

对照的版本是本机 `V 1.1.0.1`（Unity 6000.3）。

## 存档位置

`%USERPROFILE%\AppData\LocalLow\HunterStudio\LostCastle2\DataFile\GameData`

| 文件 | 说明 |
|------|------|
| `SaveData_0` … `SaveData_3` | 四个槽。空文件（0 字节）会列出来，但不能编辑 |
| `<Steam 数字 ID>\SaveData_N` | 与根目录同名文件。两边原字节一致时，保存会写两边 |
| `SaveData_N_Backup` | 游戏自己的备份。本工具不改 |
| `SaveData_N_InterruptSave`、`SaveData_N_AdventureRecord`、`History_N` | 不编辑 |

槽文件是 Base64 包住的 3DES-CBC（密钥 `HUNTER!!` 补零到 24 字节，IV `HUNTER11`）。没改灵魂石时，保存写回读入的原始字节。

## 可编辑内容

| 标签 | 内容 |
|------|------|
| 灵魂石 | 已有石头的形状、主词条、副词条、等级；可新增、删除 |

**规则：**

- 主词条下拉来自游戏 `GemSkillSheetAsset`（V 1.1.0.1）：每条主词条只属于一种形状。三角 50 条、方形 26 条、圆形 44 条、六边 33 条。副词条不限形状：三角、方形、圆形石头都可以选这 120 条非六边词条。表里没有的 id（例如禁用的占位 `Gem#X_024`）不会列出来；石头上已经写着的未知词条会留着，直到你去改它。
- 六边没有副词条。`GemSubSkillDropSheetAsset` 里只有三角、方形、圆形。写到六边上的副词条，进游戏会被清掉。
- 列表和编辑框显示 `PowerLoc` 里的效果说明。说明里的 … 是游戏按等级填进去的数值。图标换成了短词。
- 列表标出已装备和未装备。依据是预设里的 `mGemHashID` 和 `mAllEquipGemHashID`。改形状或删除后，这颗石头变成未装备。
- 游戏实际保留的等级是六边 1、其余 5。`LC2.Gem` 的静态构造函数把 `s_MaxLevel` 写成 5、`s_MaxLevel_Special` 写成 1。词条表的 `skillMaxLevel` 仍有 10、15、20，进游戏后会被改回。石头上已经超出上限的原值会留着，直到你去改它。一键拉满会把每颗石头的主词条和副词条写成这个上限，已经更高的会降下来。等级列写成「主 / 副」。
- 改形状或删除时，会把 `mGemHashID` 和 `mAllEquipGemHashID` 里的这颗石头清成 0（卸下）。不改武器孔自己的形状。
- 新增是复制一颗同形状的石头再改。这个存档里没有的形状不能新增。新石头不会处于镶嵌状态。
- 六边和古代石可能被任务重新发回来。删掉不等于永远没有。

**仍不做：** 金币、魂之花、黑铁、武器、图鉴、超等级。

## 使用注意

1. **完全退出游戏**后再改档保存。
2. 建议用存档**副本**试验；工具也会自动备份。
3. 保存时会把同一份档写入 Steam 云缓存，并拨后档内的保存时间。找不到云缓存时，保存提示会说明进游戏后仍可能被盖回。
4. 只在单机、自己的档上用。

## 测试

真档冒烟由环境变量 `LC2_SAVE` 门控（指向 `SaveData_N` 副本，只读，不会写回）：

```
LC2_SAVE=<path\to\SaveData_0> npm test
```

返回 [README](../../README.md)。
