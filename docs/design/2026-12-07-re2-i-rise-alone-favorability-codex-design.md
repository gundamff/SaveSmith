# 重生2我独自逆袭：好感度 + 图鉴故事解锁

日期：2026-12-07  
模块：`re2-i-rise-alone`  
状态：设计已确认，待实现计划  
前置：`docs/design/2026-11-26-re2-i-rise-alone-design.md`（一期资源已实现）

## 背景

一期已支持主角 8 项基础属性。用户截图显示角色页好感（心形）与「收集 / 命运图鉴」仍需编辑能力。

探路结论（本机 `SaveData.dat` + IL2CPP）：

| 面 | 存档位置 | 机制 |
|----|----------|------|
| 好感度 | 槽内 `Data`：`property_Property_*Favorability` | 与资源同形：十进制整数字符串 |
| 图鉴/故事是否解锁 | 外层袋；`GameDataMrg.IsUnLockGlobalKey` | 若 `GameData.IsUnLockAllVideo` 为真则恒 true；否则查 `_globalUnLockKeys`（持久化为 `_globalUnLockSaveKeyStr`） |

`FrameWork.Data.GameData` 与进度共用同一 `SaveData.dat`（AES 袋）。`IsUnLockAllVideo` 为外层字符串键，C# `bool.ToString()` → `"True"` / `"False"`；当前档常缺省（视为 false）。

## 目标

1. **好感度 Tab**：当前槽内白名单角色好感可编辑；缺键补建。  
2. **图鉴 Tab**：账号级开关，写入外层 `IsUnLockAllVideo`。  
3. 写回：扩展 `sealBag`，支持脏槽 + 脏外层键（含**缺键插入**）；零编辑密文字节不变。  
4. 手测通过「图鉴验收闸门」后才算图鉴完成。

## 非目标

- 按角色/条目勾选、灌满 `_globalUnLockSaveKeyStr` 全目录（除非闸门失败后的补救方案）  
- `property_Value_*` 人设词条 / `???` 资料解锁（可另期）  
- 物品、地图点、聊天进度、改 `CurKey`  
- 提交玩家真档

## 方案（已选）

扩展现有 `sealBag`（方案 1）：只补丁脏 `{uuid}_Data` 与脏外层键；不整袋 `JSON.stringify`；本期不以灌全局 videoPath 列表为主路径。

## 数据模型

### 好感度白名单

键形：`property_Property_{Id}`，`Id` 为 `PropertyTypeValue.*Favorability`。

固定列表（实现期以 IL2CPP / 真档并集为准，至少包含）：

| Id | UI 名（初稿，可实现期用游戏文案校正） |
|----|----------------------------------------|
| MMFavorability | 妹妹 |
| BZPFavorability | 包租婆 |
| LBNFavorability | 老板娘 |
| LQTFavorability | 李青铜 |
| XFPFavorability | 小富婆 |
| XXGFavorability | XXG（待校正） |
| WDLYFavorability | WDLY（待校正） |
| ZXSNFavorability | ZXSN（待校正） |
| DBNFavorability | DBN（待校正） |
| MSFavorability | MS（待校正） |
| PZFavorability | PZ（待校正） |
| XJMFavorability | XJM（待校正） |
| LJFavorability | 雷军 |
| NAMFavorability | NAM（待校正） |

规则：

- 始终展示全表；缺键读作 0，保存时 upsert。  
- 整数 `>= 0`；不设游戏硬顶。  
- 「一键拉满」写入默认上限 **999**（可常量配置）。  
- 不编辑别名键（如 `TSGSNFavorability` → 游戏映射到 `XFPFavorability`）。

### 图鉴解锁

- 状态：`unlockAllVideo: boolean` ← 外层 `IsUnLockAllVideo`；缺省 false。  
- 开：`bag.set('IsUnLockAllVideo', 'True')` 并记入 `dirtyOuterKeys`。  
- 关：写 `'False'`（同样可插入或替换）。  
- **与当前选中槽无关**；保存进同一 `SaveData.dat` 外层。

### State 增量

```ts
favorability: Record<FavorKey, number>
unlockAllVideo: boolean
dirtyOuterKeys: Set<string>  // 或等价标记
// dirty: 槽脏 || 外层脏
```

### sealBag

```ts
sealBag({
  bag, rawPlain, originalCipher,
  dirtySlotIds: ReadonlySet<string>,
  dirtyOuterKeys?: ReadonlySet<string>
})
```

- 两者皆空 → 返回原密文。  
- 槽：现有 `replaceJsonStringProperty` 替换 `{uuid}_Data`。  
- 外层：键已存在则替换字符串值；**不存在则在顶层对象内插入** `"Key":"Value"`（合法 JSON）。  
- 插入后仍走同一 AES 加密路径。

## UI

| Tab id | 标签 | 内容 |
|--------|------|------|
| `resources` | 资源 | 不变 |
| `favorability` | 好感度 | 角色列表 + 数值；可选一键拉满 |
| `codex` | 图鉴 | 说明（账号级）+ 开关/按钮「解锁全部图鉴故事」 |

文案前缀：`r2ira.tabs.*`、`r2ira.favorability.*`、`r2ira.codex.*`。  
图鉴页提示：先退游戏；与槽无关；Steam Cloud 可能回滚。

## 图鉴验收闸门（硬性）

1. 写入 `IsUnLockAllVideo=True` 后手测：角色页「收集 / 命运图鉴」与故事列表是否解锁。  
2. **若仍大面积锁定**：再解包（IL2CPP + 图鉴 UI 数据源），查 `_globalUnLockSaveKeyStr`、槽内 unlock 列表等；**查清并补方案前不宣称图鉴完成、不发版该项**。  
3. 人设 `???` 仍锁：记为已知限制（`property_Value_*`），不与本图鉴目标混为一谈。

## 测试

- 单元：好感读写/upsert；`IsUnLockAllVideo` 缺键插入 / 已有替换 / 关回 False；零编辑密文不变；槽+外层同时脏。  
- 模块：两 Tab 登记、i18n。  
- 手测：见上闸门 + `docs/HANDTEST.md` 勾项。

## 文件改动（预期）

| 路径 | 变更 |
|------|------|
| `model/bag.ts` | `sealBag` 支持 `dirtyOuterKeys` + 插入 |
| `model/favorability.ts` | 新建：白名单读写 |
| `model/codex.ts` 或 parse 内 | 读写 `IsUnLockAllVideo` |
| `parse.ts` | state / setFavorability / setUnlockAllVideo / serialize |
| `views/FavorabilityTab.vue` / `CodexTab.vue` | 新建 |
| `views/index.ts` | 登记 Tab |
| `host/i18n/zh.ts` / `en.ts` | 文案 |
| `tests/re2-i-rise-alone/*` | 覆盖上述 |
| `docs/games/re2-i-rise-alone*.md` / `CHANGELOG*` / `HANDTEST.md` | 同步 |

## 成功标准

1. 好感改数后游戏内对应角色心形/数值一致（基数；无额外显示偏移则与编辑器相同）。  
2. 图鉴闸门通过，或已按闸门升级方案并再验收。  
3. 未编辑保存密文不变；自动化测试绿。
