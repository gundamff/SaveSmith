# 失落城堡 2：灵魂石存档编辑

日期：2026-12-16  
范围：新模块 `lost-castle-2`；一期只动灵魂石（词条、等级、形状、增删）  
状态：**一期模块已写入。** 解密再加密字节一致。槽位 0 上把圆形「昏厥」从 4 级改到 5 级，游戏能加载，词条还在。形状和增删已进编辑器，还要回游戏手测。  
下一版：金币、魂之花、黑铁、武器刻印解锁、图鉴。本期不做。

## 背景

《失落城堡 2》（英文 *Lost Castle 2*；开发 / 发行 Hunter Studio；Steam AppID `2445690`）。Unity 6000.3.28f1 IL2CPP。本机版本串 `V 1.1.0.1`（`GameSettings.mShowVersionStr`）。

Windows 存档目录（本机已核实，不是安装目录）：

`%USERPROFILE%\AppData\LocalLow\HunterStudio\LostCastle2\DataFile\GameData`

| 文件 | 作用 |
|------|------|
| `SaveData_0` … `SaveData_3` | 四个槽。本机当前选中 0（`PlayerPrefs` 里 `LastSelectSaveDataIndex`） |
| `SaveData_N_Backup` | 游戏自己的备份。解密失败时会退回它 |
| `SaveData_N_InterruptSave` | 中断档，不进一期编辑 |
| `SaveData_N_AdventureRecord` | 冒险记录，不进一期编辑 |
| `History_N\History_N_*` | 历史档。不进一期编辑 |
| `<Steam账号数字>\` 下的同名文件 | 与根目录成对。本机 `136330193` 与根目录同时写入、大小一致 |

`GameSettings`、`PlayerPrefs` 是明文 JSON，不是进度档。忽略 Unity Analytics、`Player.log`。

格式（探路已证实的部分）：

1. 槽文件整文件是 Base64 文本。解码后是 3DES-CBC 密文，长度是 8 的倍数。
2. 算法是 **Triple DES / CBC / PKCS7**。密钥 24 字节：`HUNTER!!` 后面补 16 个 `0x00`。IV 8 字节：`HUNTER11`。明文是带缩进的 JSON（CRLF）。`SaveData_0`、`SaveData_0_Backup`、`SaveData_1`、`SaveData_3` 解密后再加密，与原始密文字节一致。同一 IV 下，开头相同只说明明文开头相同。
3. 游戏日志字符串：「原始数据解密异常，使用备份数据」「备份数据解密异常，存档读取失败」。解密失败会换备份，对不上就读档失败。
4. 二进制里链了 CodeStage ACTk（`ObscuredFile` / `EncryptionSettings`）。磁盘上的槽文件没有 ACTk 明文头，不能把它当成已公开的 ObscuredFile 布局直接解。
5. `Hunter.Utils.EncryptionUtils` 不是这条存档路径。`Encrypt` 是 `HUNTER!!` 加上 MD5 十六进制。`Decrypt` 走 `DESCryptoServiceProvider` 和 `FromBase64String`，喂进去的字符串是 `UOS Insight` / `UOS Request `，和槽文件无关。槽文件用的是上面的 3DES，不是这个类。
6. 明文根对象字段名是 `mInscriptionSaveData`、`mInscriptionMgrSaveData`，不是元数据里的下划线字段名。
7. 本地字节往返已经对齐。游戏还没加载过我们写出的副本，所以仍然禁止改用户目录里的存档。

灵魂石数据模型（`SaveData_0` 明文已对上。0 号槽 `mInscriptionMgrSaveData.mInscriptionGemList` 有 137 颗；3 号槽这份列表是 null）：

- 背包在 `mInscriptionMgrSaveData.mInscriptionGemList`，是数组。`mInscriptionSaveData.mInscriptionGemList` 在这两份档上是 null
- 一颗石头：`mHashID`（数字）、`mIsNewGet`、`mIsFavorite`、`slotType`（数字）、`MainPowerData`、`SubPowerData`
- 主词条和副词条都是 `{ mSkillLevel, mPowerType, SkillLevel }`。副词条可以是 null。两个等级字段都要原样带上，不能只写一个
- `slotType` 在这份档里只有 1、2、3、4。按 `GemSlotType` 的默认序号，对应 Triangle、Square、Circle、Hexagon

元数据里的名字和 JSON 不一致，编辑绑定以 JSON 为准：
- 词条：`LC2.Power.PowerEntry` 的 `mPowerType`、`mLevel`，另有 `mLockLevel`
- 等级上限：`Gem.s_MaxLevel`、`Gem.s_MaxLevel_Special`
- 形状枚举：`LC2.GemSlotType` = `Triangle`、`Square`、`Circle`、`Hexagon`、`All`、`Ancient`
- 明文里形状就在石头的 `slotType` 上。装备槽的 `_slotType` 仍然要和石头一起改，避免孔位和石头形状不一致
- 装备：`InscriptionGroupSaveData._smallSlotDataList` → `SmallSlotSaveData._slotType` + `_gemHashID`
- 大槽：`BigSlotSaveData._activatedPowerEntry`
- 词条中文名在游戏 `PowerLoc_SimplifiedChinese.json`，ID 形如 `Gem#B_025`（剑客精粹Ⅰ）。名称表从本地化生成，不把游戏资源包提交进 git

官方行为：非法孔位上的词条会被清空，严重时角色卡死（正式版补丁说明）。代码里有 `CheckAndUnEquipIllegalGemSlots`。形状和词条必须落在该形状允许的主/副词条表里，编辑才留得住。六边形不能当普通熔炼材料，任务会按完成情况补发。Ancient 同样单独标出。

## 目标

1. 存档酱能发现上述目录并打开 `SaveData_0` … `SaveData_3`。
2. 槽标题用 `mCharName`（空则「槽位 N」），副标题含 `mGameTime`、难度、灵魂石数量。
3. 灵魂石页：列出 `mInscriptionMgrSaveData.mInscriptionGemList`。每颗可改主/副词条、等级、`slotType`。可新增、可删除。
4. 新增：复制一颗同 `slotType` 的现有石头，改词条和等级，分配新的 `mHashID`。没有同形状样本时，不允许从零拼未知字段。
5. 删除：从列表移除，并清掉所有仍指向该 `mHashID` 的小槽。
6. 改形状：石头的 `slotType` 和已装备小槽的形状一起改。对不上就卸下，不留悬空 hash。
7. 词条只提供该形状允许的主/副词条。等级默认钳在 `s_MaxLevel` / `s_MaxLevel_Special`。
8. 写回：零编辑时字节一致（或设计里写明的无害差异，且游戏能加载）。改一颗石头的等级后，游戏能加载，且非法词条不会被清掉。
9. 根目录和 Steam 账号子目录成对存在、内容一致时，两处一起写。
10. 模块不碰 `fs`、不直接 `invoke`。未知字段透传。

## 非目标

- 金币、魂之花、黑铁原石、营地等级、任务、图鉴、怪物、外观、竞技场
- 中断档、冒险记录、历史档、`GameSettings`、`PlayerPrefs`
- 联机房间、邀请、匹配字段
- 熔炼、融合的随机过程本身（只改结果列表里的石头）
- 超过等级上限的「超模等级」（会花图标；不做开关）
- 内存修改器；把游戏资源包或玩家真档提交进 git
- 保证 Steam Cloud 不回滚

## 架构

### 模块边界

`id: 'lost-castle-2'` → `src/games/lost-castle-2/`，`registry.ts` 静态登记。  
文案键前缀：`lc2.`

| 文件 | 职责 |
|------|------|
| `locate.ts` | 路径模板；识别 `SaveData_0` … `SaveData_3` |
| `slots.ts` | 列出四个槽。账号子目录只用于写回镜像，不另开一套槽 |
| `crypto/` | Base64 + 3DES-CBC。参数见「加密」节。零编辑加密原始明文字节 |
| `model/save.ts` | `GameSaveData` 投影。未知字段原样保留 |
| `model/gems.ts` | 灵魂石列表、hash、槽位引用、形状与词条合法性 |
| `catalog/powers.ts` | 从 `PowerLoc` 抽的 `Gem#*` 名称。不提交游戏原文件 |
| `parse.ts` | `parse` / `serialize` / `validate` |
| `actions.ts` | 一期不挂「一键全满」 |
| `views/` | 灵魂石页。深页走 `useSessionBindings` |
| `index.ts` | `GameModule` + catalog |

封面：`cover.jpg`，Steam 商店头图（App 2445690），文档声明版权归 Hunter Studio。

### 定位

```ts
windowsPathTemplates: [
  '%USERPROFILE%\\AppData\\LocalLow\\HunterStudio\\LostCastle2\\DataFile\\GameData',
]
identifyAnyOf: ['SaveData_0', 'SaveData_1', 'SaveData_2', 'SaveData_3']
```

不用未注入的 `%APPDATA%`。空文件（本机 `SaveData_2` 长度为 0）识别为槽，但不可打开编辑。

`sessionFiles` 只含该槽的 `SaveData_N`。Backup / Interrupt / AdventureRecord / History 不读入编辑缓冲。写回时若 `<steamId>\SaveData_N` 与根目录原字节一致，两处写同一结果。

### 可编辑面

一个 Tab：灵魂石。

| 操作 | 规则 |
|------|------|
| 改词条 | 主、副分开选。候选项来自该形状的允许表。不在表内的现有词条只显示、不让改到更非法的值 |
| 改等级 | 整数。下限沿用这颗石头该词条的当前最小合法值；新石头用 1。上限取 `s_MaxLevel`，特殊词条取 `s_MaxLevel_Special` |
| 改形状 | `Triangle` / `Square` / `Circle` / `Hexagon` / `All` / `Ancient`。换形状后词条若不合法，先挡住并说明，不静默清空 |
| 新增 | 必须有同形状模板。新 `_dataHashID` 不得与列表和槽位里已有 hash 冲突。新石头默认不装备 |
| 删除 | 同时清掉指向它的 `_gemHashID`。六边形、Ancient 删除前在界面标明「任务可能补发」 |

大槽 `_activatedPowerEntry` 本期只透传，不进表单。

### 未知字段

`GameSaveData` 其余 80 个字段、石头上除 hash / 主副词条 / 形状以外的字段，序列化时按原结构写回。不重组字典键顺序，除非加密层本身要求。

### 校验 / 错误

- Base64 非法、解密失败、JSON/对象对不上 `GameSaveData`：`INVALID_FORMAT`，不写盘。
- 词条与形状不匹配、等级越界、hash 冲突、删掉后槽位仍悬挂：`validate` 拒绝保存。
- 游戏侧仍可能清掉我们漏判的非法词条。手测标准是：改后的词条还在，且没有卡死。

### 加密

槽文件 = Base64( 3DES-CBC-PKCS7( JSON ) )。

| 参数 | 值 |
|------|----|
| 算法 | `des-ede3-cbc`（Triple DES，三段，CBC） |
| 密钥 | 24 字节。前 8 字节是 ASCII `HUNTER!!`，后 16 字节是 `0x00` |
| IV | 8 字节 ASCII `HUNTER11` |
| 填充 | PKCS7 |
| 明文 | UTF-8 JSON。游戏写出的文本带缩进和 CRLF。零编辑必须加密原始明文字节，不能重新 `JSON.stringify` |

`SaveData_0`、`SaveData_0_Backup`、`SaveData_1`、`SaveData_3` 都用这一组参数解出 JSON，再加密后与解码后的原始密文相同。

写回门槛（2026-12-16）：

1. 算法已落在 `crypto/tripleDes.ts`（`node-forge` 的 3DES-CBC，与 Node `des-ede3-cbc` 对齐）。
2. 零编辑 `parse → serialize` 返回读入的原始文件字节，不重新 `JSON.stringify`。
3. 只改一颗已有石头的等级：圆形「昏厥」（`Gem#A_006`，hash `1818871463`）4→5，游戏加载后词条还在。槽位 0 和 Steam 镜像都写过；游戏自己的 `SaveData_0_Backup` 没动。
4. 形状、增删已进编辑器。改形状或删除时清掉 `mGemHashID` 和 `mAllEquipGemHashID` 里的这个 hash，不改武器孔的 `mSlotType`。这两项还没进游戏手测。

词条允许表来自 V 1.1.0.1 的 `GemSkillSheetAsset`（bundle `defaultpackage_assets_addressableassets_presetdata_inscriptionconfigdata`）。每条 `powerType` 只有一个 `slotType`：三角 50、方形 26、圆形 44、六边 33。主词条和副词条用同一张表。`Gem#X_024` 是禁用占位，不在表里。存档里已经写着、但表里没有的 id 仍可保持原样。`skillMaxLevel` 在表上是六边 1，其余 5 / 10 / 15 / 20。游戏不按这列保留等级：`LC2.Gem` 的静态构造函数把 `s_MaxLevel` 写成 5、`s_MaxLevel_Special` 写成 1。编辑器上限取两者中较小的那个。已经超出上限的原值会留着，直到用户去改它。一键拉满把主词条和合法副词条写成这个上限，高于上限的会降下来。

`GemSubSkillDropSheetAsset` 的 `mainSlotType` 只有 1、2、3。六边不写副词条。石头上原来就有的六边副词条，整颗没改时仍原样保留；一旦改这颗石头，副词条要清掉。

效果文案来自 `PowerLoc_*` 的 intro。图标标签换成短词，`<arg>` 显示成 …。装备标记来自预设的 `mGemHashID` 与 `mAllEquipGemHashID`。

### 测试与验收

- 单元测试用**合成明文**（加密层单独测向量）。玩家真档不进 git。
- 真档往返用环境变量门控，没有对照向量就 `skip`，不假绿。
- 手测（用户在副本上做）：退出游戏 → 改等级 → 进游戏仍在 → 改一个合法形状 → 增一颗 → 删一颗且对应槽卸下。确认 Steam 云没有把档盖回去。

## 风险

| 风险 | 处理 |
|------|------|
| 加密未对齐就写盘 | 硬门槛没过就只读，且 `serialize` 原样返回 |
| 非法词条被清空或卡死 | 形状允许表 + `validate` 拒绝；手测看词条是否还在 |
| 超等级花图标 | 钳制在 `s_MaxLevel`，不提供超限开关 |
| 删石头后槽位悬空 | 删除时清 `_gemHashID` |
| hash 撞车 | 新增时查重 |
| 根目录和账号子目录只写了一边 | 原字节一致才镜像写 |
| Steam Cloud 回滚 | 文档要求先退游戏，建议关云或接受回滚 |
| 版本更新改字段 | 文档写明 `V 1.1.0.1` / Unity 6000.3；未知字段透传 |
| 六边形 / Ancient 被任务补发 | 界面标明，不假装删了就永远没了 |

## 权利

非官方工具。存档格式与资源版权归 Hunter Studio。封面用商店图时在游戏文档里声明。仅限单机、退出游戏后、对副本操作。
