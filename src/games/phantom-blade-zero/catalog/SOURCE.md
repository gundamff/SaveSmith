# Phantom Blade Zero item catalog provenance

This catalog was derived from the local Steam build `26266538`
(`CL-301524_JKS-17219`) on 2026-10-30. It is not a transcription from a wiki
and does not derive display names from save IDs.

## Resource inputs

The following assets were mounted read-only from
`ProjectPBZ/Content/Paks/ProjectPBZ-Windows.utoc`:

- `/Game/PBZContent/DataTable/Item/DT_InventoryData`
- `/Game/PBZContent/DataTable/Item/DT_InitItem`
- `/Game/PBZContent/DataTable/UI/DT_UsableItem`
- `/Game/PBZContent/DataTable/UI/DT_ShopItemTable`
- `zh-Hans` localization resources
- `en` localization resources

The build-matched mapping was
`ProjectPBZ-5.7.4-301524-full.usmap` (SHA-256
`c7fb911bc24ec7a3c77fbf1cbe62c57bec1dcc8b621ea305ac9e50b4d9fb6651`).

Normalized CUE4Parse exports:

- `tables.zh-Hans.json`: SHA-256
  `a660910516b601c7f746bee03d4a8988a0bea5486ab8c64c2d2fc5f58e7173f8`
- `tables.en.json`: SHA-256
  `4f58ff6a8b738d0a30b5a431f112681c091a763496629af38af0a2d310b96cee`

Chinese names are resolved by localization namespace/key from the
`zh-Hans` resources. The build's `en` resources contain no translations for
these item-name keys, so catalog `en` is intentionally empty. English UI
therefore shows a readable ID form such as `Weapon Material 01` /
`Item Traversing` instead of inventing English game text or falling back to
Chinese.

`Player.Dust` is labeled 意识尘埃 in Chinese UI. The same `en` localization
pass found no Dust translation, so English UI keeps `Dust`.

## Selection and exclusions

The output contains 112 rows:

- 27 `Weapon_Material_*` rows whose resource classification is
  `ItemDetailType::Material` plus either
  `WeaponUpgradeMaterial` or `ShaChiWeaponUpgradeMaterial`
- 12 growth (`consumable` category) rows matching in-game 养成 materials:
  - black stone / killing-aura amber and their fragments (`Item_001`,
    `Item_002`, `Item_Piece_001`, `Item_Piece_002`) — flagged
    `thresholdRisk: true`
  - sha-qi core (`ShaqiHexin`)
  - core progression (`I_060002` 榕树之心)
  - accessory upgrade materials (`Ac_Material_1`, `Ac_Material_4`)
  - medicine upgrade materials (`Medi_Material_1`..`3`)
  - ordinary consumable `Item_Traversing` (穿行符)
- 73 snap-soul / 铸魂 materials (`snap-soul-material` category): `TU_*`
  rows whose `MaterialType` is `WeaponSnapSoulMaterial` or
  `ShaChiWeaponSnapSoulMaterial` (S3 finished mats and S1 fragments).
  Placeholder `I_000006` (铸魂道具占位) stays excluded.

Excluded from the **Resources** inventory catalog: memory flowers, books,
quest / narrative placeholders, and weapon / sha-qi return tokens.
Literature books / pages / memory flowers are edited on the Codex tab via
separate catalogs (`codexBooks.json`, `codexMemories.json`), not here.
Weapon `AlreadySnapSoul` / soul-temper fields remain unset in the equipment
UI (setdefault on create only).

`Item_Traversing` keeps the conservative application safety limit of `0..99`.
Other growth items, weapon materials, and snap-soul materials use `0..9999`.
Real-save `MaxAmount` tracks per-record state rather than a stable item
definition, so save values are not copied into this static catalog.

## Real-save shape audit

The save under `Saved/SaveGames/Steam/<SteamID64>/PBZSaveGame.sav` was parsed
in memory through the existing PBZ module. The sample-free report recorded
identical five required fields on every observed inventory record:
`AcquiredCycle`, `CurrentAmount`, `DirtyTime`, `FirstAddTime`, and
`MaxAmount`. Amount/cycle fields were numbers and time fields were strings.
No IDs, names, values, timestamps, or save bytes were written to that report.

Deletion removes the inventory key from `Inventory.InventoryInfos` entirely
(same shape as never having owned the item).

## Enemy codex catalog (`codexEnemies.json`)

Full enemy-codex rows (177) for the Codex tab come from
`/Game/PBZContent/DataTable/DT_CodexEnemyDataTable` (CUE4Parse dump
`%TEMP%\pbz-codex-export\out\DT_CodexEnemyDataTable.json`, 2026-11-13).
Each row keeps `id`, Simplified Chinese name, `enemyClass` SoftObject path
(same shape as `__Advanced__.Codex.DiscoveredEnemies` / `RevealedEnemies`),
`isBoss`, `enemyType`, `ownMapId`, and `displayOrder`. Regenerate via the
TEMP `PbzCodexDump` tool + `scripts/_pbz-analyze-codex.mts` (see
`docs/design/2026-11-13-phantom-blade-zero-codex-research.md`). Do not commit
raw IoStore dumps.

## Literature books / memories (`codexBooks.json`, `codexMemories.json`)

From the full `DT_InventoryData` dump (CUE4Parse `%TEMP%\pbz-lit-export\out\inventory-full.json`;
`zh` display names refreshed 2026-11-30 from Steam build `26936481`
`%TEMP%\pbz-rebuild-export\out\DT_InventoryData.json` `_rowKey`):

- Books: `EItemTypes::Book` (22) + pages `EItemTypes::BookPage` (218)
- Memories: `MemoryFlower` (37) + `MemoryFlowerPetal` remnants (128)

`parentId` = `IntegrationItemID`. Page keys are mixed `Page_*` and `R_*`
(most pages are `R_*`); petals are `F_*`. Do NOT filter by id prefix — the
first pass missed ~192 `R_*` pages that way. Per-book page counts match the
in-game page pips (e.g. `Book_08` 杀气改造之谜 = 8 pages).

Owned state is per-run `Inventory.InventoryInfos[id]` (`CurrentAmount > 0`).
Unlocking a book/flower also writes linked pages/petals. Chinese `_rowKey` plus
editor-catalog EN where available. Map names reuse `codexMaps`.

## Boss display names (`bosses.ts`)

Boss / enemy UI names come from the same build's
`/Game/PBZContent/DataTable/DT_CodexEnemyDataTable` field
`Enemy_CH_Hans_Name` (already Simplified Chinese strings in the table).
Mounted via CUE4Parse + the same USMAP / IoStore AES key as items; see the
re-playbook §6. Two save-only IDs absent from the codex row keys are aliased:

- `BP_Monster_HookMan` → 猎杀者：追命
- `BP_Monster_YuCong` → 卅四号.混沌魔偶：“玉琮”

English `en` is intentionally empty; UI falls back to a readable ID form.

## Equipment catalog (`equipment.json`)

Unique gear rows (main weapons / phantom weapons / accessories) were derived
from the same Steam build `26266538` on 2026-11-06 by reading local IoStore
tables:

- `DT_WeaponData`
- `DT_ShaqiWeaponData`
- `DT_Accessory`

plus `zh-Hans` / `en-US` Game.locres names. Experimental / unsupported rows
were filtered out. Accessory `maxLevel` comes from table upgrade text keys;
weapon / phantom rows without a table max use SaveSmith default `20`.

Field layout for save writes follows publicly documented PBZ inventory
semantics (MIT reference tooling); SaveSmith does not ship that project's
source, UI, icons, or runtime pak reader.

Counts at generation time: 29 main-weapon, 27 phantom-weapon, 73 accessory.

Weapon / phantom `maxLevel` is the max **game grade** (stored `WeaponLevel` /
`ShaChiWeaponLevel`). The editor keeps a 0-based strengthen count internally
and shows `count + 1` in the UI so a save with `WeaponLevel: 20` displays as 20.
Accessory `maxLevel` is max `CurrentLevel` (no +1).

## Boss difficulty whitelist (`bossDifficulties.json`)

Steam build `26367565` (2026-11-09). Slot `BossRecord.*.Records` keys are
`<CycleCount>_<EDifficultMode>` as documented in shipped gameplay script
`ProjectPBZ/Content/JavaScript/Gameplay/BossCombatRecorder.js` (mounted via
CUE4Parse; not redistributed). `EDifficultMode` ordinals `0..4` map to 辅助 /
入阵者 / 破局者 / 逆天者 / 六十六天 (`UI_Setting_05` / `UI_Setting_06` /
`UI_Setting_11`, `UI_SelectDifficutly_09` in
`/Game/PBZContent/DataTable/Localizaion/DT_LocTable`). English display labels
follow Start Menu asset names (`EasyDifficulty` … `NightMareDifficulty`) because
this build’s `lang_en_US` cells for those rows are empty.

The catalog enumerates cycles `0..99` (same upper bound as
`model/progress.ts` `MAX_CYCLE_COUNT`) × difficulties `0..4` → **500** rows.
`order = cycle * 10 + difficulty` for stable dropdown sorting (assumes
`EDifficultMode` stays single-digit ordinals `0..4`).

Regenerate:

```powershell
npx vite-node scripts/pbz-build-boss-difficulties.mts
```

Optional: set `PBZ_BOSS_DIFF_MAX_CYCLE` before running if the game raises the
cycle cap in a future build.

## Regeneration

Full save-crypto **and resource unpack** steps (tool download, AES/usmap/Oodle,
FModel vs CUE4Parse, Codex Boss dump):  
[docs/design/2026-10-30-phantom-blade-zero-re-playbook.md](../../../../docs/design/2026-10-30-phantom-blade-zero-re-playbook.md) **§6**.


```powershell
$env:PBZ_EXPORT_DIR="$env:TEMP\pbz-item-export"
$env:PBZ_SAVE="F:\SteamLibrary\steamapps\common\PBZ\ProjectPBZ\Saved\SaveGames\Steam\<SteamID64>\PBZSaveGame.sav"
npx vite-node scripts/pbz-discover-item-assets.mts
node --experimental-strip-types scripts/pbz-build-item-catalog.mts
```

Equipment JSON refresh (after producing a local `catalog.json` from the
installed game with a MIT IoStore reader):  
`node --experimental-strip-types scripts/pbz-build-equipment-catalog.mts`

AES keys, USMAP bytes, raw game exports, player saves, player identifiers,
tool binaries, and temporary reports are not redistributed.
