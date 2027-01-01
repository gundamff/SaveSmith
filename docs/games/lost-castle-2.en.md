# Lost Castle 2

[中文](lost-castle-2.md) | **English**

Unofficial save-editing notes. Rights holder **Hunter Studio** (Steam AppID [2445690](https://store.steampowered.com/app/2445690/)). Not affiliated with the official game. The library cover is the Steam store header; copyright remains with Hunter Studio.

Checked against local `V 1.1.0.1` (Unity 6000.3).

## Save location

`%USERPROFILE%\AppData\LocalLow\HunterStudio\LostCastle2\DataFile\GameData`

| File | Role |
|------|------|
| `SaveData_0` … `SaveData_3` | Four slots. A 0-byte file is listed and is not editable |
| `<Steam id>\SaveData_N` | Mirror of the root file. Saved to both only when the original bytes match |
| `SaveData_N_Backup` | The game's own backup. This tool does not touch it |
| `SaveData_N_InterruptSave`, `SaveData_N_AdventureRecord`, `History_N` | Not edited |

Slot files are Base64-wrapped 3DES-CBC (key `HUNTER!!` zero-padded to 24 bytes, IV `HUNTER11`). If no soul stone changed, save writes the original file bytes back.

## What you can edit

| Tab | Contents |
|-----|----------|
| Soul stones | Shape, main affix, sub affix, and level of stones you already have; add and delete |

**Rules:**

- Main affix dropdowns come from the game's `GemSkillSheetAsset` (V 1.1.0.1). Each main affix belongs to one shape: 50 triangles, 26 squares, 44 circles, 33 hexagons. Sub affixes ignore shape: triangle, square, and circle stones can take any of those 120 non-hex affixes. Ids missing from the sheet (such as the disabled placeholder `Gem#X_024`) are not offered. An unknown affix already on a stone stays until you change it.
- Hexagons have no sub affix. `GemSubSkillDropSheetAsset` only lists triangles, squares, and circles. A sub written onto a hexagon is removed by the game.
- The list and the editor show the effect text from `PowerLoc`. `…` is the number the game fills in from the stone's level. Icons are replaced with short words.
- The list marks equipped and unequipped stones from `mGemHashID` and `mAllEquipGemHashID`. Changing shape or deleting marks that stone unequipped.
- The game keeps hexagons at 1 and every other stone at 5. `LC2.Gem`'s static constructor stores `s_MaxLevel = 5` and `s_MaxLevel_Special = 1`. The sheet's `skillMaxLevel` still lists 10, 15, and 20, and the game rewrites those back down. A value already above the cap is kept until you change it. Max all levels writes that cap onto every main and sub affix, and lowers anything higher. The level column shows main / sub.
- Changing shape or deleting clears that hash in `mGemHashID` and `mAllEquipGemHashID` (the stone is unequipped). The weapon socket's own shape is left alone.
- Add copies an existing stone of the same shape. A shape this save does not contain cannot be added. The new stone is not equipped.
- Hexagon and Ancient stones can be granted again by tasks. Deleting one does not mean it stays gone.

**Out of scope:** coins, soul flowers, black iron, weapons, codex, and over-cap levels.

## Notes

1. **Quit the game** before saving.
2. Prefer a **copy** of the save. The tool also keeps its own backups.
3. Saving also writes the Steam cloud cache and moves the save timestamp forward. If that cache is missing, the save notice says the game can still restore the previous file.
4. Single-player, your own save only.

## Tests

Real-save smoke is gated by `LC2_SAVE` (a `SaveData_N` copy; the test only reads it):

```
LC2_SAVE=<path\to\SaveData_0> npm test
```

Back to [README](../../README.en.md).
