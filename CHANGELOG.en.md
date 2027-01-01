# Changelog

[中文](CHANGELOG.md) | **English**

## [1.0.1] - 2027-01-01

### Added

- **Phantom Blade Zero**: The Progress tab edits total game time (`HasGameTime`) and current-cycle game time (`CurrentCycleGameTime`) separately. After NG+, the two values can differ.
- **Phantom Blade Zero**: The 66-Day tab can delete one NightmareRun slot, or all of them at once.
- **Castlevania: Belmont's Curse**: The Overview tab can edit play time in seconds.
- **ACE COMBAT 8**: New Assault records tab can force-unlock campaign ace records, including Acrobates (ID 49).

### Fixed

- **ACE COMBAT 8**: The Skins tab now warns that Unlock visible writes DLC / ACE PASS skins. If the account does not own that downloadable content, the game reports that it cannot read downloadable content used in the save.
- **ACE COMBAT 8**: “Unlock visible” no longer grants entitlement aircraft the save does not already own (F-14A / Su-30SM / ADFX-02).
- **ACE COMBAT 8**: Owning an aircraft now unlocks that hangar-tree node and its prerequisite nodes, and grants the matching parts. The save stores PlaneID / PartsID, not the table NodeID. “Unlock visible” unlocks all 90 tree nodes, including parts.
- **Lost Castle 2**: Soul-stone sub affixes are no longer limited by the stone's shape. A circle stone can take a triangle or square sub affix. Main affixes still follow shape. Hexagons still have no sub affix.
- **Eslabong**: English UI no longer shows Chinese skill, class, stat, or relic names.

## [1.0.0] - 2026-12-30

### Added

- **Remote announcements and compatibility notices**: the game library can show global announcements, per-game compatibility/risk notices, and an update tip (opens GitHub Releases; no auto-install). The manifest is fetched concurrently from GitHub and Gitee mirrors; the first successful response wins. Fetch timeout is longer; a failed or invalid fetch is skipped silently so core offline save editing is unchanged. Startup diagnostics log only in debug builds or when `SAVESMITH_DEBUG` is set.

### Fixed

- **Library remote announcements**: announcements are no longer hidden when display props are omitted.

## [0.18.11] - 2026-12-23

### Added

- **DragonSword: Awakening**: The World tab can edit the Mercenary Crew name and playtime (hours/minutes). The name writes `tb_advent_status.NICK_NAME`; playtime writes `PLAY_TIME` on the same table (seconds).
- **DragonSword: Awakening**: The Unlock tab can grant heroes already in this game version. The write inserts `tb_character` and a zeroed `tb_equip_mount` row. Unreleased characters and cosmetics are not inserted.

### Fixed

- **DragonSword: Awakening**: Auto-detect reads this machine's Steam library list and prefers the library that actually has the game installed, so edits are not written to a leftover `SaveGames` folder.

## [0.18.10] - 2026-12-17

### Fixed

- **Lost Castle 2**: Edited soul stones are no longer replaced by the Steam cloud copy after launching the game. Saving writes the same file into the Steam cloud cache and moves the in-file save time forward by one second. If the cache cannot be found, the editor says so and still saves locally.

## [0.18.9] - 2026-12-16

### Fixed

- **Lost Castle 2**: Hexagon soul stones no longer keep a sub affix. The game's sub-affix table has no hexagon row, and loading the save removes it.
- **Lost Castle 2**: Soul-stone levels are clamped to the value the game keeps. `LC2.Gem`'s static constructor stores `s_MaxLevel = 5` and `s_MaxLevel_Special = 1`. Sheet caps of 10, 15, and 20 are rewritten back down in-game.

### Changed

- **Lost Castle 2**: Affixes show the in-game effect text. The list marks equipped and unequipped stones. Soul stones can be raised or lowered, main and sub, to the level the game keeps in one step. The level column shows main / sub.

### Added

- **Lost Castle 2**: Soul stone tab. Edit shape, main affix, sub affix, and level; add by copying a same-shape stone; delete. Affixes come from the game's `GemSkillSheetAsset`: each affix belongs to one shape. Levels cap at 1 for hexagons and 5 for every other stone. Changing shape or deleting unequips the stone. An unchanged stone list writes the original bytes back. Checked against V 1.1.0.1. Shape, add, and delete still need an in-game pass. Library cover is the Steam store header (App 2445690, © Hunter Studio).

## [0.18.8] - 2026-12-11

### Fixed

- **Phantom Blade Zero**: Dust the game already stored above 99999999 no longer fails the whole save as invalid JSON. The stored number is kept. The resources field max is at least the current value, so opening the page does not lower it. Saves at or below that cap still cannot be edited above 99999999.

## [0.18.7] - 2026-12-07

### Added

- **Re2 I Rise Alone**: Favorability tab (current-slot whitelisted `*Favorability`, missing keys created, fill-all; Chinese labels from unpack mapping)
- **Re2 I Rise Alone**: Codex tab “unlock all codex stories” (`IsUnLockAllVideo` on outer bag); profile `???` out of scope

## [0.18.6] - 2026-12-07

### Fixed

- **Eslabong**: untouched mercenary numbers are no longer rounded or capped on save. Career move speed in a live save reaches about 260; the old cap of 200 wrote every faster fighter as 200. Item affixes the game wrote outside the editor range are kept too.
- **Eslabong**: saving no longer copies the skill list over the hotkey bar when the skills were not edited. Order, empty slots, and extra slots stay. Hotkeys are updated only when the skill list itself changes.
- **Eslabong**: the experience cap is 20000, up from 5000. Autosaves already contain 5723, and opening a fighter no longer snaps that experience down to 5000.

## [0.18.5] - 2026-12-03

### Added

- **ACE COMBAT 8**: catalog now includes Ver.1.02.000 (Steam build 26581806) Su-30SM Flanker-H -MIHALY- with SP weapons 8AAM / HPAA / LASM, plus 69 skins and 57 emblems from that update. Toggles still write the campaign save the same way.

## [0.18.4] - 2026-12-02

### Fixed

- **Eslabong**: mercenary defense is a 0–1 ratio (birth / growth base / career) and is no longer rounded to an integer. Every save was writing defense as 0, and the editor step of 1 could not restore it. Writes keep the original fraction; values outside 0–2 are still clamped.

## [0.18.3] - 2026-11-30

### Changed

- **Phantom Blade Zero**: refresh Codex books / pages / memory flowers / petals Chinese display names from Steam build `26936481` unpack; item IDs and parent links unchanged

## [0.18.2] - 2026-11-26

### Added

- **Re2 I Rise Alone**: manual/auto slots inside single `SaveData.dat`; all 8 protagonist base stats editable (missing keys created); no favorability/codex
- **Re2 I Rise Alone**: library cover from Steam library header (App 3816120)

## [0.18.1] - 2026-11-19

### Fixed

- **Eslabong**: mercenary or item rows the game originally wrote above the editor cap no longer block an entire save when left unchanged. Edits that push a row past the limit relative to the value read are still rejected. The dialog names the mercenary/item and field.
- **Phantom Blade Zero**: editing game time writes the same second count to every internal slot whose document JSON matched the edited slot before the change.
- **Phantom Blade Zero**: when the last plaintext directory entry is all zeros from the slot-name length through the end, that entry is ignored instead of failing the container with an empty slot name. Other empty slot names still fail, with the entry index and offset.

## [0.18.0] - 2026-11-16

### Added

- **BALL x PIT**: town resources (gold/wheat/wood/stone) + one-click ball/passive/combo encyclopedia unlock; patches main and `_backup` separately; no enemy bestiary
- **BALL x PIT**: library cover from Steam library hero (App 2062430)

## [0.17.14] - 2026-11-16

### Added

- **Phantom Blade Zero**: Resources tab adds a Snap-Soul Materials category for 73 `TU_*` items (`WeaponSnapSoulMaterial` / `ShaChiWeaponSnapSoulMaterial`); does not edit weapon `AlreadySnapSoul`
- **Phantom Blade Zero**: deleting 66-days / `NightmareRun*` moves to a top-level **66-Day** tab (delete button when slots exist; empty state otherwise)

### Notes

- 66-days slot deletion was verified on a user-provided NightmareRun save: in-game load list no longer shows those slots; Auto/Manual load normally. Still back up before use (the tool also auto-backs up)

## [0.17.13] - 2026-11-15

### Added

- **Phantom Blade Zero**: Resources tab can delete all in-container 66-days / `NightmareRun*` slots; keeps Auto/Manual; removes paired `NightmareCycleStart_*` / `NightmareLineStart_*`; rewrites `__Advanced__.LastContinueSlot` to a remaining Manual/Auto when it pointed at a deleted slot
  - This has **not yet been verified against a real save**; back up before use (the tool also auto-backs up)

### Fixed

- **Phantom Blade Zero**: a single abnormal equipment entry no longer blocks saving the whole file. Previously, if any equipment's level field was a decimal or exceeded the old 999 cap, the entire save failed validation and every edit (records, materials, codex) was rejected. Such entries are now read by flooring to an integer instead of blocking saves
- Equipment level ceiling raised from 999 to 999999; decimals accepted (floored)
- Per-item validation on write is unchanged: illegal values are still rejected before saving

## [0.17.12] - 2026-11-13

### Added

- **Phantom Blade Zero**: new Codex tab with three categories —
  - **Enemies** (account-wide `__Advanced__.Codex`): per-row discover/reveal switches, one-click unlock, filter by status/kind/map; 177 entries
  - **Books** (run slot `InventoryInfos`): 22 books + 218 pages as an expandable tree with per-page toggles and an "x/y pages" sub-progress that matches the in-game page count
  - **Memories** (run slot): 37 memory flowers + 128 remnants as an expandable tree with per-remnant toggles and an "x/y remnants" sub-progress
- Pages/remnants and their book/flower are independent save keys; unlocking a whole book/flower also grants its children
- Added Chinese map-name catalog (`codexMaps`): `OwnMapID` shows the chapter's Chinese name and supports filtering by map

### Notes

- Memory category hint: filling it only writes the collected state; it does not trigger the in-game unlock animation or max-HP reward (requires completing in-game)
- Enemy English names are not in this build's locres; the English UI shows a readable ID rather than inventing a translation

## [0.17.11] - 2026-11-09

### Added

- **Phantom Blade Zero**: Records tab filterable dropdown to move an existing boss record to another whitelisted difficulty key; refuses unknown or occupied targets with localized friendly errors

## [0.17.10] - 2026-11-07

### Fixed

- **Phantom Blade Zero**: equipment records missing `WeaponLevel` / `ShaChiWeaponLevel` / `CurrentLevel` (common before first strengthen) no longer fail the whole slot with `PBZ_INVALID_EQUIPMENT` (missing fields read as level 0)
- **Host**: add zh/en copy for `PBZ_INVALID_EQUIPMENT` (slot + equipment id)

## [0.17.9] - 2026-11-06

### Added

- **Phantom Blade Zero**: internal `NightmareRunN` slots (NG+ / high difficulty) are editable like AutoSave/ManualSave; **not yet verified against a real Nightmare save** — back up first

## [0.17.8] - 2026-11-06

### Added

- **Phantom Blade Zero**: Resources tab can edit main weapons / phantom weapons / accessories (add, upgrade level, delete); strong corrupt-save + backup warning

### Notes

- **Phantom Blade Zero**: refuses deleting equipped main/phantom weapons; accessory delete clears matching `AccessoryIDs` slots; per-item effects are not verified
- **Phantom Blade Zero**: add list hides owned items; main/phantom UI levels match in-game grades (0-based strengthen count + 1)

## [0.17.7] - 2026-11-05

### Fixed

- **Phantom Blade Zero**: stacks with `CurrentAmount > MaxAmount` no longer fail the whole slot with `PBZ_INVALID_INVENTORY_MAX`; dirty serialize raises `MaxAmount` to at least `CurrentAmount` so death/records edits are not blocked

## [0.17.6] - 2026-11-04

### Added

- **Host**: save success / no-change toasts; validation and write failures open a copyable error dialog
- **Host**: one-click diagnostics copy (version, OS, module, slot, save-dir listing, last error, log tail)
- **Host**: local logs at `%AppData%/SaveSmith/logs/savesmith-YYYYMMDD.log`

## [0.17.5] - 2026-11-03

### Changed

- **Phantom Blade Zero**: dirty slots rewrite as Oodle stored (`compression=2`, `0xCC06` chunks) instead of zlib; Oodle-only viewers (e.g. HeyBox) generally parse them

## [0.17.4] - 2026-11-03

### Added

- **Phantom Blade Zero**: Progress tab — read-only cycle week; editable current-cycle game time (`HasGameTime` / `CurrentCycleGameTime`, dual-written)
- **Phantom Blade Zero**: Records tab can edit boss best times where `BestTimeMs` already exists (whole-second precision)
- **Phantom Blade Zero**: Boss Chinese names from Codex `DT_CodexEnemyDataTable` (covers common record IDs)

### Notes

- **Phantom Blade Zero**: cycle week is read-only — in-game week is not driven by editing `CycleCount`; UI estimates `max(CycleCount, CycleRecords count)+1`
- **Phantom Blade Zero**: does not edit `CycleRecords`, endings, or nightmare cycles; sub-second `BestTimeMs` is lost when editing
- **Phantom Blade Zero**: dirty slots rewrite as zlib; Oodle-only viewers (e.g. HeyBox) may fail; in-game re-save does not reliably restore Oodle

## [0.17.3] - 2026-11-02

### Added

- **FINAL FANTASY RESONANCE**: Recognize Nintendo Switch export dumps (extensionless `GameSaveDataN`); pick a JKSV/Checkpoint folder to edit (same format as PC)

## [0.17.2] - 2026-11-02

### Added

- **Phantom Blade Zero**: new Records tab for total deaths and per-boss death counts (encountered bosses)
- **Library**: sort game cards by last opened time; among unused games, ones with a save folder rank first

### Fixed

- **Phantom Blade Zero**: live material stacks above the catalog edit cap (e.g. gear >9999) no longer invalidate the whole save

### Notes

- **Phantom Blade Zero**: dirty slots are rewritten as zlib; if HeyBox or similar viewers fail to parse, load and save once in-game before syncing

## [0.17.1] - 2026-10-31

### Added

- **Phantom Blade Zero**: expand growth catalog to 12 items (black stone/amber and fragments, sha-qi core, banyan heart, accessory/medicine mats, Traversing Charm, …) with searchable add and inventory delete
- **Phantom Blade Zero**: resources tabs Weapon Upgrade Materials / Growth; Chinese Dust label 意识尘埃; readable IDs when English strings are empty
- **Phantom Blade Zero**: save-crypto / asset-unpack playbook; promo copy and covers for Bilibili

### Notes

- **Phantom Blade Zero**: cumulative threshold items (e.g. black-stone fragments) usually do not crash when amounts are edited, but permanent bonuses typically do not apply; documented in UI and game docs
- **Phantom Blade Zero**: Traversing Charm remains capped at SaveSmith safety limit `0..99`

## [0.17.0] - 2026-10-30

### Added

- **Phantom Blade Zero**: one physical `PBZSaveGame.sav`, with internal `AutoSave` / `ManualSave` entries exposed as editable slots
- **Phantom Blade Zero**: PBZS AES-256-GCM authenticated container, portable Oodle WASM reads, and zlib writes
- **Phantom Blade Zero**: edits only Dust and existing materials in each internal slot; no adding or unlocking entries
- **Phantom Blade Zero**: Steam store cover, bilingual game docs, and a read-only in-memory real-save regression gated by `PBZ_SAVE`

## [0.16.0] - 2026-10-27

FINAL FANTASY RESONANCE save editing.

### Added

- **FINAL FANTASY RESONANCE**: `GameSaveData*.sav` (SVHD + AES-256-ECB + UE5.5 GVAS); Gil / party / items / visions / maps / bestiary Libra; named equipment & consumable dropdowns (job-filtered); quick actions (unlock gear · visions · materials pack, shop restock, chest reset, …); Simplified Chinese name catalog; Steam store-header cover; Clean-room implementation

## [0.15.0] - 2026-10-26

Castlevania: Belmont's Curse support (character / inventory / Tarot).

> **Note (Belmont's Curse):** This game is too trashy for the author to bother finishing, so related features are only partially tested. Feedback welcome if something breaks.

### Added

- **Castlevania: Belmont's Curse**: Edit `BuildSave_*.sav` (UTF-8 JSON); Character tab persistent scalars (level, XP, upgrade fragments, etc.)
- **Castlevania: Belmont's Curse**: Addressables-derived `catalog/items.json` + `arcana.json` (en + zh; zh-tw fallback; category / abstract); inventory type filter; add by type / add-all for weapons·charms·spells·skins (skips abstract / Doppelganger); equipment edit (no world-pickup dual-write)
- **Castlevania: Belmont's Curse**: **Tarot** tab — unlock all 15 Arcana; complete all Works of Mercy (tasks + gifts); Abilities / Exploration tabs removed; `PLAYERPREFS.sav` is never listed or written
- User docs and [HANDTEST](docs/HANDTEST.md) checklist

### Fixed

- **Castlevania: Belmont's Curse**: Extract no longer requires ASCII `itemID` in bundles (recovers whip tiers and more spells); add-all weapons ≈ 28 collectibles
- **Castlevania: Belmont's Curse**: Current HP / MP / heal charges are read-only — Mirror of Life load restores them, so editing those fields does nothing in-game; raise caps via upgrade fragments instead

## [0.14.4] - 2026-10-12

ACE COMBAT 8: safer post-clear unlocks; aircraft / skins / emblems write path aligned with the reference editor.

### Fixed

- **ACE COMBAT 8**: Post-clear unlocks / pseudo NG+ use the UE54 tree writer and stub Free Mission 1–31 records; they **no longer merge 100% skin/emblem/medal/tree ID dumps** (that produced checksum-valid files the game still rejected on mid-campaign saves)
- **ACE COMBAT 8**: Owning an aircraft syncs tree nodes, `AircraftTypeRecords`, and SP1; SP2/SP3 are per-plane toggles; Unlock visible skips mission loaners and opens all SP (aligned with [ac8-save-editor](https://github.com/RivaTesu/ac8-save-editor))
- **ACE COMBAT 8**: Skin/emblem Unlock visible batches into one tree rewrite; post-clear unlocks also set Ace `MenuMiscFlag`

## [0.14.3] - 2026-10-04

ACE COMBAT 8: independent Aircraft / Skins / Emblems / Mission-rank tabs; list and rank writes use a full GVAS tree rewrite like the reference editor.

### Added

- **ACE COMBAT 8**: Aircraft / Skins / Emblems / Mission-rank tabs; names extracted from the reference editor assets (DataTable + English loc), PNG icons not bundled
- Docs capability matrix; 100% snapshot now includes `OwnedAircrafts` IDs

### Fixed

- **ACE COMBAT 8**: Growing fields (skins / emblems / aircraft) are serialized from the property tree then checksummed (same as [ac8-save-editor](https://github.com/RivaTesu/ac8-save-editor) `Writer.Save`), so CRC-valid files no longer fail to load
- **ACE COMBAT 8**: Mission ranks only poke existing `HighestRank` letters; ancestor Size fields are rebuilt on save

### Notes

- A `.sys` filename in the middle of the Easy Anti-Cheat splash (e.g. `RTCoreMini64.sys`) is a blocked overlay driver (RivaTuner and similar), not a bad save

## [0.14.2] - 2026-10-04

ACE COMBAT 8: post-clear unlocks now merge 100% reference lists (skins/emblems/medals/tree) and activate Ace UnlockData.

### Added

- **ACE COMBAT 8**: “Enable post-clear unlocks / Pseudo NG+” merges reference aircraft-tree, skin, emblem, and medal IDs; `FeatureFlagMask` includes Ace difficulty; activates UnlockData entry `1800001`
- Progress tab shows skin / emblem / medal counts and Ace UnlockData state
- Docs: checksum salt, Feature bit table, capability matrix, and field snapshot (no third-party full save binary)

## [0.14.1] - 2026-10-04

Fix incomplete ACE COMBAT 8 post-clear unlocks: sync hangar situations and aircraft-tree nodes, and warn against moving the mission cursor to the finale.

### Fixed

- **ACE COMBAT 8**: “Enable post-clear unlocks / Pseudo NG+” now writes the full clear `FeatureFlagMask` (`0x3EFC`, including Aircraft Tree), syncs Free Mission and hangar situation IDs 1–31, and merges cleared-save aircraft-tree nodes; previously only the flag delta and Free Missions were updated, so in-game menus could still look locked
- **ACE COMBAT 8**: Progress tab warns not to set last completed/played mission IDs to 30/31 (finale soft-lock); use Pseudo NG+ to reset the cursor to 0

## [0.14.0] - 2026-10-02

Adds ACE COMBAT 8: WINGS OF THEVE campaign editing (MRP, post-clear unlocks, pseudo NG+).

### Added

- **ACE COMBAT 8**: edit current / total MRP in `Campaign.sav`
- **ACE COMBAT 8**: Progress / Playthrough — enable post-clear privileges (FeatureFlag + CompletionCount + all Free Missions), or pseudo NG+ (reset mission cursor, keep hangar/MRP, keep clear privileges)
- Recomputes `Checksum` on write (`CRC32(PackedData, seed 0x41916EBD)`) so the game does not report a corrupted save

### Fixed

- **Host**: save-path probing now includes `%LOCALAPPDATA%` (needed by ACE COMBAT 8 and similar titles)

## [0.13.0] - 2026-10-02

Dead Cells gains an Unlock tab (all unlockables); fixes save detection when Steam is not on D:.

### Added

- **Dead Cells**: the Unlock tab replaces the Skins tab and covers all **472 unlockable items** — weapons & skills 201, mutations 57, aspects 13, skins 149, heads 43, permanent upgrades 22 — with search, category filter and per-item or batch unlock/lock
- Items missing from the save are appended to `itemProgress` (reusing the object-append support)

### Fixed

- **Save path detection**: path templates now support `*` wildcard segments (for Steam `userdata\<account id>`) and walk the common Steam roots (C: default plus `Steam` / `SteamLibrary` on D/E/F), fixing save detection when **Steam is not installed on D:**; templates whose env vars are unavailable are skipped instead of producing junk paths

## [0.12.0] - 2026-10-01

Dead Cells gains a Boss Stem Cell (difficulty) selector.

### Added

- **Dead Cells**: Resources tab now offers a "Boss Stem Cells (difficulty)" dropdown (0–5: Normal / Hard / Very Hard / Expert / Nightmare / Hell); writes `bossRuneActivated` and syncs `BossRune1..N` into the permanent item lists

### Notes

- The Boss Stem Cell field semantics (count vs. bitmask) are not yet verified in-game; if the difficulty does not change, please share a save copy

## [0.11.0] - 2026-10-01

Dead Cells gains a Skins tab that can unlock every outfit and head.

### Added

- **Dead Cells**: Skins tab — all 149 outfits + 43 heads shipped with the game, with search, type filter, per-skin unlock/lock and batch actions on the current list
- **Dead Cells**: skins missing from the save get a **new `itemProgress` entry** — the codec now supports appending entries to object arrays (previously string arrays only)

## [0.10.1] - 2026-10-01

Dead Cells: skins become dropdowns; Boss Rush unlock fields get localized names.

### Changed

- **Dead Cells**: skin / head skin switched from text input to a searchable **dropdown** covering all 149 outfits and 43 heads shipped with the game (localized names)
- **Dead Cells**: Boss Rush unlock fields now show localized names (Game mode, Base, Cloak, Pants, Belt, Helmet, Armor, Weapon, Material) with the raw field name as a subtitle
- `scripts/extract-dead-cells-names.mjs` also emits `data/skins.json`

## [0.10.0] - 2026-10-01

Dead Cells gains a rune editor; the read-only stats table is dropped and skins / Boss Rush move into Resources.

### Added

- **Dead Cells**: Runes tab — unlock / clear permanent runes (Vine, Teleport, Ram, Spider, Homunculus, Customization, Challenger, Explorer, Traveler, Richter), names from the game localization; one-click unlock all
- **Dead Cells**: hxbit codec now supports adding/removing string-array entries (previously in-place value edits only)

### Changed

- **Dead Cells**: removed the read-only lifetime stats table; skins and Boss Rush toggles moved into the Resources tab

### Notes

- **Dead Cells**: the rune storage slot is not yet community-verified; the tool writes to both `permanentItems` and `metaItems`. If it does not take effect in-game, please share a save copy.

## [0.9.1] - 2026-10-01

Dead Cells blueprint entries now show Chinese display names; fixes a save-blocking negative-sentinel bug.

### Fixed

- **Dead Cells**: `itemProgress.investedCells` can be a negative sentinel (e.g. `-2`) in real saves, which the save validator wrongly rejected (blocking save). Only Gold/Cells are range-checked now.
- **Dead Cells**: blueprint entries show the game’s official localized names (e.g. 圆斩箭塔 / 均衡之刃), extracted from the installed game by `scripts/extract-dead-cells-names.mjs`; unknown ids fall back to the raw identifier.

## [0.9.0] - 2026-10-01

Adds **Dead Cells** meta-progression editing.

### Added

- **Dead Cells** (Motion Twin / Evil Empire, Steam AppID 588650): PC user_N.dat container (59-byte header + zlib + hxbit) codec; resources (gold/cells), blueprint unlocks (itemProgress), statistics (read-only UserStats + skins / Boss Rush unlocks)
- Generic hxbit (HXS) codec layer: self-describing schema parsing, untouched bytes written back verbatim, SHA-1 checksum recomputed on save
- Real-save smoke test gated by the DC_SAVE env var

### Notes

- Quit the game completely before editing (Steam Cloud upload on exit would overwrite changes)

## [0.8.0] - 2026-09-24

Chaos Front can recruit defeated-faction pilots; clarifies Chaos Galaxy 2 commander faction usage.

### Added

- **Chaos Front**: Pilots tab “Add” — only leaders / spymasters / commanders from defeated factions; removing them from that faction roster on add to avoid duplicate-ID crashes; mission-unlock pilots unsupported

### Docs

- **Chaos Galaxy 2**: Document that commanders have no standalone owner field; use the Fleets tab to assign them for “My faction” (in-app hint updated)

## [0.7.0] - 2026-09-22

Adds **Eslabong** full save editing (pure TypeScript write-back).

### Added

- **Eslabong** (shirowita, Steam AppID 4560660): Godot RSCC `.res` + sidecar `.json`; overview (gold/renown/codex), fighters, items
- Save recomputes sidecar `integrity` and keeps `gold` in sync with `.res` `player_gold`
- Fighters tab can edit equipped relic rolled stats in place; Chinese labels (class/skills/relics/stats)
- Static hard bounds for editable scalars (input min/max + save validation)

### Infrastructure / Docs

- Game notes in `docs/games/eslabong.en.md`; cover from Steam store header (© shirowita)
- Module tests under `tests/eslabong/`; real-save smoke gated by local AppData paths

## [0.6.0] - 2026-09-17

Adds **Chaos Galaxy 2**; hardens fleet / commander editing UX.

### Added

- **Chaos Galaxy 2** (ChaosGalaxyStudio, Steam AppID 1537910): binary ES3 slots `savedataN.cg2` plus `config.cg2` collections; resources, planets, commanders, fleets, unlocks, collection
- Faction / skill-chip selects show names (with `#id`); unlock flag “Alien content unlock” includes an explanation
- Commanders: default to my faction, name/ID search, faction column; max-my-faction button
- Fleets: card layout (meta + unit-slot grid); default to my faction; loading state when switching to all factions
- Host tab-switch busy overlay held an extra frame to reduce freeze when mounting heavy panels

### Infrastructure / Docs

- Game notes and screenshots in `docs/games/chaos-galaxy-2.en.md`; extract via `scripts/extract-chaos-galaxy-2.mjs`
- Real-save e2e gated by `CG2_SAVE` / `CG2_E2E_SAVE` / `CG2_E2E_CONFIG`; player saves are never committed

## [0.5.1] - 2026-09-14

Chaos Front Resources tab can edit the Committee calendar (in-game date).

### Added

- Chaos Front: edit Committee calendar year / month / day on Resources; syncs `PlayerDay` and `HistoryTime` (for time-gated endings)

## [0.5.0] - 2026-09-12

Adds **DragonSword: Awakening**; slot glob fix, Chinese CID labels, busy overlays, and About copy fix.

### Added

- **DragonSword: Awakening** (HOUND13, Steam AppID 4570720): SQLCipher v4 slot `*_SlotN.db`; currency, stackables, cooking/recipes, characters, team, equipment, unlock (characters/titles/karma), owned cosmetics/mounts, world position
- Validation: amounts and stacks must be non-negative and finite; positions must be finite; team CIDs must be owned or empty (`0`)
- Bilingual CID label catalog; editor hint linking to the [th.gl database](https://dragonswordawakening.th.gl/)
- README Shields.io badges (downloads / version / license / Windows)

### Fixed

- Host `slotFilePatterns` multi-star globs (DragonSword `*/*_Slot*.db` no longer finds a folder with zero slots)
- About disclaimer always uses the multi-game product wording (never SaveSmith / current game as the sole rights holder)
- Busy overlay for load / save / tab switch; yield a frame before heavy serialize so “Saving…” can paint

### Changed

- DragonSword cover replaced with Steam store header (© HOUND13)

### Infrastructure / Docs

- Game notes in `docs/games/dragon-sword.en.md`; codec follows the [gfriloux public format docs](https://github.com/gfriloux/dragonsword-save-editor/tree/main/docs) (clean-room; no community editor source)
- Catalog tooling: `scripts/convert-dragon-sword-catalog.mjs` + local `merge-dragon-sword-zh-from-pak.mjs` (`Zh_CN`)

## [0.4.1] - 2026-09-11

Fixes editor number inputs that would not stick; unit table shows level.

### Fixed

- Host `session.revision` + table-row snapshots so Chaos Front unit XP / planet stats / resources InputNumbers refresh after in-place `markRaw` edits
- Formation tab drops fragile `invTick`; all tabs subscribe to `editor.rev`
- Same hardening for Terraria character / inventory and Wanderburg resources
- Chaos Front: sanitize 未使用 unit unlocks on load; filter placeholders from Add Unit
- Wanderburg: validate silver field (`INVALID_SILVER`)

### Changed

- Chaos Front units table: dedicated Level column (`+N`), aligned with pilots layout

### Infrastructure

- `useSessionBindings` / `editorBindings`; reactivity contract tests

## [0.4.0] - 2026-09-11

Adds **Terraria**; Chaos Front unlock skips unused placeholders; clearer backups.

### Added

- **Terraria**: vanilla player `.plr` (character stats, coins, hotbar / inventory / equipment); searchable item catalog
- Backup panel shows local timestamps and file sizes

### Fixed

- Chaos Front: unlock-all / checklist skips unit types named 未使用 (unlocking them crashes the game)

### Infrastructure / Docs

- `npm run dist` emits `SaveSmith-<version>-windows-x64.exe`; Release workflow matches
- README / hand-test notes for Terraria; details in `docs/games/terraria.en.md`

## [0.3.0] - 2026-09-10

Branding and docs cleanup; header donate.

### Added

- Header **Donate**: WeChat / Alipay QR codes + [PayPal](https://paypal.me/gundamff) (same dialog from About)

### Changed

- Refresh 存档酱 branding: desktop icons, header/About logo, and README banner use the new chibi mascot
- README uses a supported-games table linking to `docs/games/*`; add UI screenshots

## [0.2.0] - 2026-09-09

Second release. Adds **Wanderburg**, 存档酱 branding, and a full unlock catalog with bilingual names.

### Added

- **Wanderburg** module: nested `Generation_*/SaveData.json` slots; `StringCipher` (Rijndael-256-CBC + PKCS7) decrypt/write; keeps `SaveData.backup.json` in sync
- Resources tab: silver / silver before last run
- Unlock tab: full `UnlockableData.allUnlockables` checklist; names follow UI locale (official `LocaTest_zh`, English fallback)
- Branding: Chinese name 存档酱, logo, library polish; Wanderburg cover art

### Fixed

- Silver edits reverting on blur; wrong padding causing the game to reject saves and restore from backup
- Backup delete in UI; backup names use `SaveData_{stamp}.bak`

### Infrastructure / Docs

- Nested relative-path slot discovery; Wanderburg unlock-catalog extraction runbook (kept local, not in the repo)
- GitHub Actions `CI` / `Release` (portable build on `v*` tags)

## [0.1.0] - 2026-09-09

First release. Windows x64 **portable** exe. Ships *Chaos Front* only.

### Added

- Game library: cover, localized names, save-folder probe, Steam store page (AppID 2770330)
- Editor: slot list, resources / planets / formation / units / pilots / unlock / collection
- Header shows current game, save folder, and slot; slot subtitle is in-game save time
- Auto-backup before save (last 10 copies per file under `backup/`)
- Windows overwrite uses atomic replace; a failed write keeps the live file
- Chinese / English UI; uses system WebView2 (no bundled Chromium)

### Notes

- Unofficial, single-player only. Quit the game first and test on a **copy**
- One-click fill buttons live inside tabs, not beside them
- No macOS / Linux build in this release
