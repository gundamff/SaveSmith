import type { MessageTree } from './zh'

export const en: MessageTree = {
  app: {
    brandZh: 'Cundang-chan',
    tagline: 'Hammer your saves into shape'
  },
  library: {
    title: 'Game Library',
    subtitle: 'Choose a game below to open and edit your local saves',
    detected: 'Save folder found',
    missing: 'Not found, please choose manually',
    chooseDir: 'Choose save folder',
    openGame: 'Open',
    store: 'Store page',
    unrecognized: 'This folder is not a save directory for this game'
  },
  nav: {
    about: 'About',
    donate: 'Donate',
    langZh: '中文',
    langEn: 'English'
  },
  donate: {
    title: 'Support SaveSmith',
    hint: 'Optional tips are appreciated. Scan WeChat / Alipay in China, or use PayPal elsewhere.',
    wechat: 'WeChat Pay',
    alipay: 'Alipay',
    paypal: 'Open PayPal',
    close: 'Close'
  },
  editor: {
    quitGame: 'Please quit the game before editing saves.',
    save: 'Save',
    library: 'Back to library',
    dirty: 'Unsaved',
    unsavedConfirm: 'You have unsaved changes. Leave anyway?',
    slotUnreadable: 'This slot cannot be loaded',
    emptySlots: 'No save slots found',
    restoreConfirm: 'Restore this backup? The current file will be backed up first.',
    saveDir: 'Save folder',
    currentSlot: 'Current slot',
    noSlot: 'No slot loaded',
    busyParse: 'Parsing save…',
    busySave: 'Saving…',
    busyView: 'Loading panel…',
    backups: 'Backups',
    savedToast: 'Saved {0} file(s) · {1}',
    cloudMissing: 'Saved locally. The Steam cloud cache was not updated, so launching the game can still restore the previous stones.',
    noChangesToast: 'No changes to save',
    validationFailed: 'Validation failed',
    saveFailed: 'Save failed',
    copyDetails: 'Copy details',
    copyOk: 'Copied',
    copyFailed: 'Copy failed, please try again',
    stackTrace: 'Stack trace',
    close: 'Close'
  },
  diagnostics: {
    copy: 'Copy diagnostics',
    copied: 'Diagnostics copied',
    copyFailed: 'Copy failed, please try again'
  },
  slots: {
    load: 'Load',
    empty: 'Empty',
    unreadable: 'Unreadable',
    savedAt: 'Saved {0}'
  },
  backups: {
    title: 'Backups',
    restore: 'Restore',
    delete: 'Delete',
    deleteConfirm: 'Delete backup {0}? This cannot be undone.',
    deleteFailed: 'Could not delete backup {0}; the file may still be under backup/.',
    empty: 'No backups',
    file: '{0}',
    target: 'Target {0}'
  },
  about: {
    title: 'About',
    version: 'Version {0}',
    github: 'GitHub repository',
    donate: 'Donate',
    close: 'Close',
    disclaimer:
      'Unofficial tool. Not affiliated with, authorized by, or endorsed by {0} / {1}. For personal, offline study by owners of a legitimate copy only. Online / multiplayer use is prohibited.',
    disclaimerGeneric:
      'Unofficial tool. Not affiliated with, authorized by, or endorsed by any game publisher. For personal, offline study by owners of a legitimate copy only. Online / multiplayer use is prohibited.'
  },
  remote: {
    regionLabel: 'Remote notices and update tips',
    updateTitle: 'Update available: {0}',
    updateBody:
      'Download the portable build from GitHub Releases. Core editing stays offline; this tip never auto-installs.',
    openReleases: 'Open Releases',
    dismiss: 'Dismiss',
    announcementTitle: 'Announcement',
    compatTitle: 'Compatibility notice',
    verifiedBuilds: 'Verified Steam build(s): {0}'
  },
  te: {
    tabs: {
      character: 'Character',
      inventory: 'Inventory'
    },
    character: {
      name: 'Name',
      difficulty: 'Difficulty',
      life: 'Life',
      mana: 'Mana',
      platinum: 'Platinum',
      gold: 'Gold',
      silver: 'Silver',
      copper: 'Copper',
      fillMax: 'Fill life/mana to max',
      renameHint: 'Edits the in-file name only; the .plr filename is not renamed (keeps map folder links).'
    },
    difficulty: {
      classic: 'Classic',
      mediumcore: 'Mediumcore',
      hardcore: 'Hardcore',
      journey: 'Journey'
    },
    inventory: {
      hotbar: 'Hotbar',
      main: 'Main inventory',
      armor: 'Armor / vanity / accessories',
      picker: 'Pick item',
      search: 'Search name or ID',
      pickerHint: 'The catalog has 6000+ items; at most 100 are listed here—type to narrow results.',
      colItem: 'Item',
      colStack: 'Stack',
      hint: 'Click the name to search or clear; edit stack on the right. Armor has no stack.'
    },
    item: {
      empty: '(empty)'
    }
  },
  wb: {
    tabs: {
      resources: 'Resources',
      unlock: 'Unlock'
    },
    resources: {
      silver: 'Silver',
      silverBeforeLastRun: 'Silver before last run',
      empty: 'No editable resource fields in this save'
    },
    unlock: {
      progress: 'Unlocked {0} / {1}',
      unlockAll: 'Unlock all',
      clearAll: 'Clear all',
      unlockedAll: 'All catalog unlocks enabled',
      cleared: 'Cleared catalog unlocks (kept unknown IDs)',
      types: {
        captain: 'Captains',
        crew: 'Crew',
        module: 'Modules',
        vehicle: 'Vehicles / Weapons',
        decoPet: 'Deco / Pets'
      }
    }
  },
  es: {
    tabs: {
      overview: 'Overview',
      fighters: 'Fighters',
      items: 'Items'
    },
    actions: {
      maxProgress: 'Max all fighters level / exp',
      clearInjuries: 'Clear all injuries'
    },
    overview: {
      readonlyNotice: 'Quit the game before editing and saving.',
      quitNotice: 'Quit the game before editing and saving.',
      writeDisabled: 'Integrity is not ready; view only — saving changes is disabled.',
      teamName: 'Team name',
      gold: 'Gold',
      renown: 'Renown',
      developmentStars: 'Development stars',
      season: 'Season',
      week: 'Week',
      savedAt: 'Saved at',
      difficulty: 'Difficulty',
      challengeTower: 'Challenge Tower submitted',
      yes: 'Yes',
      no: 'No'
    },
    fighters: {
      empty: 'No editable fighters in this save',
      name: 'Name',
      profession: 'Profession',
      level: 'Level',
      experience: 'Experience',
      injured: 'Injured',
      growthStyles: 'Growth styles',
      growthStylesHint: 'Select one or more',
      equipped: 'Equipped relics',
      equippedSlot: 'Slot {0}',
      equippedEmpty: 'Empty slot',
      skills: 'Skills',
      skillSlot: 'Skill {0}',
      injury: 'Injury',
      injuryBattles: 'Injury battles left',
      clearInjury: 'Clear injury',
      maxProgress: 'Max level / exp',
      birth: 'Birth stats',
      growthBase: 'Growth base',
      career: 'Career stats',
      personality: 'Personality',
      aiProfile: 'AI profile'
    },
    items: {
      empty: 'No editable items in this save',
      definition: 'Item',
      quality: 'Quality',
      exceptionalRoll: 'Exceptional roll',
      instanceId: 'Instance ID',
      stats: 'Rolled stats',
      noStats: 'This item has no editable rolled stats',
      statId: 'Stat',
      amount: 'Amount',
      ratio: 'Ratio'
    }
  },
  cf: {
    actions: {
      fillResources: 'Max credits / prestige / stars',
      maxUnits: 'All +6',
      maxPilots: 'All Lv10',
      unlockAll: 'Unlock all units and gear',
      maxCollection: 'Max endings + collection'
    },
    tabs: {
      resources: 'Resources',
      planets: 'Planets',
      formation: 'Formation',
      units: 'Units / Ships',
      pilots: 'Pilots',
      unlock: 'Unlock',
      collection: 'Collection'
    }
  },
  cg2: {
    actions: {
      fillResources: 'Max gold / supply / prestige',
      maxCommanders: 'Max commanders',
      unlockAll: 'Unlock all known flags',
      maxCollection: 'Max collection'
    },
    tabs: {
      resources: 'Resources',
      planets: 'Planets',
      commanders: 'Commanders',
      fleets: 'Fleets',
      unlock: 'Unlock',
      collection: 'Collection'
    }
  },
  ds: {
    tabs: {
      currency: 'Currency',
      items: 'Items',
      characters: 'Characters',
      team: 'Team',
      equipment: 'Equipment',
      cooking: 'Cooking',
      unlock: 'Unlock',
      cosmetics: 'Cosmetics',
      world: 'World'
    },
    actions: {
      maxCurrency: 'Max currency'
    },
    cidHint:
      'Adding items/characters needs game CIDs. Look up names and CIDs in the th.gl DragonSword database (characters, items, cooking, etc.).',
    cidHintLink: 'Open th.gl database'
  },
  ac8: {
    tabs: {
      resources: 'Resources',
      progress: 'Progress / NG+',
      aircraft: 'Aircraft',
      skins: 'Skins',
      emblems: 'Emblems',
      assault: 'Assault records',
      missions: 'Mission ranks'
    },
    hint: {
      quitAndCloud: 'Quit the game completely and temporarily disable Steam Cloud before editing.'
    },
    resources: {
      currentMrp: 'Current MRP',
      totalMrp: 'Lifetime MRP (TotalMRP)',
      syncTotal: 'Set Total MRP equal to Current MRP'
    },
    progress: {
      hint: '“Enable post-clear unlocks” writes clear FeatureFlags, Ace (incl. MenuMiscFlag), Free Mission / hangar 1–31, and stubs matching mission records; it does not move the cursor or dump 100% skins/emblems (use Unlock visible on those tabs). Pseudo NG+ also resets mission IDs to 0. Campaign DLC aircraft need CompletionCount ≥ 1.',
      missionIdWarn: 'Do not manually set last completed/played mission ID to 30 or 31 — the game resumes from that cursor and can soft-lock without full clear records. If stuck, use Pseudo NG+ to reset the cursor to 0.',
      completionCount: 'Clear count (CompletionCount)',
      lastCompleted: 'Last completed mission ID',
      lastPlayed: 'Last played mission ID',
      featureFlags: 'FeatureFlagMask',
      freeMissions: 'Free Mission unlocks',
      hangarSituations: 'Hangar situations unlocked',
      treeNodes: 'Aircraft tree nodes unlocked',
      skins: 'Skins unlocked',
      emblems: 'Emblems unlocked',
      medals: 'Medals unlocked',
      aceUnlock: 'Ace difficulty UnlockData',
      yes: 'Yes',
      no: 'No'
    },
    actions: {
      postCampaignUnlocks: 'Enable post-clear unlocks (keep story)',
      pseudoNgPlus: 'Pseudo NG+ (reset story + unlocks)'
    },
    lists: {
      searchId: 'Search ID',
      searchName: 'Search name or ID',
      onlyLocked: 'Locked only',
      unlockVisible: 'Unlock visible',
      lockVisible: 'Lock visible',
      id: 'ID',
      name: 'Name',
      unlocked: 'Unlocked',
      owned: 'Owned',
      skinsHint:
        'Search by name and toggle unlock. “Unlock visible” rewrites the save tree once (ac8-save-editor Check All).',
      skinsDlcWarn:
        'Unlock visible writes every skin, including F-14A & Skin Set, Customizable Cosmetic Set, and Su-30SM / ADFX-02 ACE PASS skins. If the account does not own that downloadable content, the game reports that it cannot read downloadable content used in the save. Do not confirm a reset; quit the game and restore a backup.',
      emblemsHint:
        'Search by name and toggle unlock. “Unlock visible” rewrites the save tree once (ac8-save-editor Check All).',
      aircraftHint:
        'Owning syncs that aircraft tree node and its prerequisite parts, and unlocks SP1 (hangar purchase). Toggle SP2/SP3 per plane; Unlock visible skips mission loaners and entitlement aircraft the save does not already own (F-14A / Su-30SM / ADFX-02), opens every other SP weapon, and unlocks the whole hangar tree, including part nodes. Already-owned entitlement aircraft can still be toggled.',
      assaultHint:
        'Assault records are the campaign named aces. The switch writes OwnedAssaultRecords; Unlock visible rewrites the save tree once. Acrobates is ID 49.',
      spWeapons: 'Special weapons',
      missionOnly: 'Mission loaner (not sold in the tree)',
      entitlement: 'Entitlement aircraft (needs the matching DLC / pass; bulk unlock will not grant it)'
    },
    missions: {
      hint: 'You can only change ranks on missions you have already flown. Uncleared missions have no record to edit.',
      id: 'Mission',
      lastRank: 'Last rank',
      noRecord: 'no record',
      allS: 'Set existing records to S'
    }
  },
  bc: {
    tabs: {
      overview: 'Overview',
      character: 'Character',
      inventory: 'Inventory',
      tarot: 'Tarot'
    },
    hint: {
      quitAndCloud: 'Quit the game completely and temporarily disable Steam Cloud before editing.',
      mirrorRestoresVitals:
        'Loading from a Mirror of Life restores full HP/MP and heal charges, so editing the fields below has no lasting effect. Raise caps via health/mana upgrade fragments instead.'
    },
    overview: {
      version: 'Save version',
      saveDate: 'Saved at',
      playTime: 'Play time (seconds)'
    },
    character: {
      playerId: 'Character ID',
      level: 'Level',
      experienceCurrent: 'Current XP',
      healthUpgradeFragmentCount: 'Health upgrade fragments',
      manaUpgradeFragmentCount: 'Mana upgrade fragments',
      atkBonusUpgradeCount: 'ATK bonus upgrades',
      defBonusUpgradeCount: 'DEF bonus upgrades',
      currentHealth: 'Current health (restored on load)',
      currentMana: 'Current mana (restored on load)',
      currentHealChargesCount: 'Heal charges (restored on load)',
      currentTheHermitDeathDefianceCount: 'Hermit death defiance charges'
    },
    inventory: {
      items: 'Inventory',
      equipment: 'Equipped',
      weapon: 'Weapon',
      spell: 'Sub-weapon / spell',
      skin: 'Skin',
      charmSlot: 'Charm slot {0}',
      empty: '(empty)',
      emptyList: 'Inventory is empty',
      colSlot: 'Slot',
      colId: 'ID',
      colName: 'Name',
      colActions: 'Actions',
      colCategory: 'Type',
      add: 'Add',
      remove: 'Remove',
      addPlaceholder: 'Search item name or ID…',
      typeFilter: 'Type',
      catAll: 'All',
      catAllAddable: 'All addable',
      addAll: 'Add all {0}',
      addedAll: 'Added {1} {0}',
      addedAllNone: 'Already own every {0}',
      addableOnlyHint: 'Add covers weapons / charms / spells / skins only; clues and keys are omitted. Charm slots list owned charms — use “Add all charms” first if the list looks short.',
      cat: {
        weapon: 'Weapon',
        spell: 'Spell',
        charm: 'Charm',
        skin: 'Skin',
        clue: 'Clue',
        key: 'Key',
        other: 'Other'
      },
      needCatalog: 'Name catalog not ready: run the extract script on a dev machine to generate catalog/items.json before editing inventory.',
      noWorldSync: 'World pickup state is not synced: added items may be pickable again at their original locations.',
      readonlyHint: 'Read-only until the name catalog is ready; unknown IDs show as raw strings.'
    },
    tarot: {
      hint: 'Unlock Tarot Arcana cards and complete all Works of Mercy (tasks + gifts). Does not dual-write world pickups or PLAYERPREFS.',
      needCatalog: 'Tarot catalogs not ready: generate catalog/arcana.json and catalog/mercy.json first.',
      cards: 'Arcana cards',
      unlockAll: 'Unlock all Arcana',
      unlockedAll: 'Unlocked {0} Arcana',
      unlockedAllNone: 'All Arcana already unlocked',
      mercy: 'Works of Mercy',
      mercyProgress: 'Tasks {0}/{1} · Gifts {2}/{3}',
      completeMercy: 'Complete all Works of Mercy',
      mercyDone: 'Completed {0} new Works of Mercy tasks (and unlocked gifts)',
      mercyDoneNone: 'All Works of Mercy already complete',
      colNum: '#',
      colName: 'Character',
      colSpell: 'Spell',
      colStatus: 'Status',
      statusOn: 'Unlocked',
      statusOff: 'Locked'
    }
  },
  ffr: {
    tabs: {
      records: 'Records',
      status: 'Party',
      items: 'Items',
      visions: 'Visions',
      maps: 'Maps',
      bestiary: 'Bestiary',
      journal: 'Journal',
      artifacts: 'Artifacts'
    },
    hint: {
      quitAndCloud: 'Quit the game completely and temporarily disable Steam Cloud before editing.'
    },
    records: {
      gil: 'Gil (currentMoney)',
      playTime: 'Play time (seconds)',
      winNum: 'Battles won'
    },
    status: {
      unitId: 'Unit ID',
      name: 'Name',
      experience: 'EXP',
      hp: 'HP',
      mp: 'MP',
      weapon: 'Weapon',
      armor: 'Armor',
      vision: 'Vision',
      equipHint:
        'Weapons/armor are filtered by class (e.g. Fina = bows only). Visions list owned entries. Wrong weapon types can crash the game.'
    },
    items: {
      id: 'Item ID',
      name: 'Name',
      num: 'Qty',
      add: 'Add / set qty',
      pick: 'Pick item'
    },
    visions: {
      id: 'Vision ID',
      name: 'Name',
      awakening: 'Awakening',
      synchroSum: 'Synchro sum',
      actions: 'Actions',
      maxSynchro: 'Max synchro'
    },
    maps: {
      mapId: 'Map ID',
      name: 'Name',
      known: 'Known',
      visited: 'Visited',
      cleared: 'Cleared'
    },
    bestiary: {
      filter: 'Search ID / name',
      id: 'SaveId',
      name: 'Name',
      defeat: 'Defeats',
      analyzed: 'Libra',
      yes: 'Scanned',
      no: 'Not scanned',
      actions: 'Actions',
      libra: 'Libra',
      libraAll: 'Libra-scan all'
    },
    journal: {
      storyReadonly: 'Story Progress flags: {0} entries (read-only).',
      safeHint:
        'No quest/request delete here. The sidebar Backup “Delete” only removes a local backup file, not save data.',
      quests: 'Quest board',
      questsReadonly: 'Delivery quantities are read-only — editing them often soft-locks or crashes the game.',
      questId: 'Quest ID',
      deliveryId: 'Delivery ID',
      quantity: 'Qty',
      requests: 'Requests',
      requestsReadonly: 'Request progress is read-only (same reason).',
      requestId: 'Request ID',
      progress: 'Progress index',
      colosseum: 'Colosseum',
      coloId: 'Battle ID',
      clearCount: 'Clears',
      shops: 'Shop limits (read-only table; use quick action to restock)',
      shopsHint: 'Use toolbar “Restock shops” to zero CurrentBuyNum.',
      shopId: 'Shop',
      itemId: 'Item',
      bought: 'Bought',
      maxOrder: 'Max'
    },
    artifacts: {
      missing:
        'This save has no artifactList (the game may omit it until you own an artifact).',
      id: 'Item ID',
      name: 'Name',
      active: 'Active',
      add: 'Add artifact'
    },
    actions: {
      maxMoney: 'Max Gil',
      unlockGear: 'Unlock gear / consumables',
      unlockVisions: 'Unlock all visions',
      materialsPack: 'Materials pack (adamantite / shards / keys)',
      revealMaps: 'Reveal all maps',
      libraAll: 'Libra-scan all',
      restockShops: 'Restock shops',
      resetChests: 'Reset opened chests'
    }
  },
  dc: {
    tabs: {
      resources: 'Resources',
      blueprints: 'Blueprints',
      unlock: 'Unlock',
      runes: 'Runes'
    },
    resources: {
      deathMoney: 'Gold',
      deathCells: 'Cells',
      bossCells: 'Boss Stem Cells (difficulty)',
      heroSkin: 'Skin',
      heroHeadSkin: 'Head skin',
      bossRush: 'Boss Rush unlocks',
      field: 'Field',
      idx: 'Index',
      unlock: 'Unlocked',
      unreadable: 'Save structure cannot be parsed; view-only'
    },
    difficulty: {
      normal: 'Normal',
      hard: 'Hard',
      veryHard: 'Very Hard',
      expert: 'Expert',
      nightmare: 'Nightmare',
      hell: 'Hell'
    },
    bossRush: {
      unlockedGameMode: 'Game mode',
      basementUnlock: 'Base',
      capUnlock: 'Cloak',
      pantUnlock: 'Pants',
      skirtUnlock: 'Belt',
      skullUnlock: 'Helmet',
      topUnlock: 'Armor',
      weaponUnlock: 'Weapon',
      materialUnlock: 'Material'
    },
    blueprints: {
      name: 'Item',
      itemId: 'Item ID',
      unlocked: 'Unlocked',
      isNew: 'New',
      investedCells: 'Invested cells',
      unreadable: 'Save structure cannot be parsed; editing disabled'
    },
    runes: {
      name: 'Rune',
      unlocked: 'Unlocked',
      unlockAll: 'Unlock all',
      clearAll: 'Clear all',
      hint: 'Runes are permanent upgrades; names come from the game localization. Confirm in-game after editing (a backup is taken automatically).',
      unreadable: 'Save structure cannot be parsed; rune editing disabled'
    },
    unlock: {
      name: 'Name',
      kind: 'Type',
      search: 'Search name / ID',
      unlocked: 'Unlocked',
      unlockVisible: 'Unlock listed',
      clearVisible: 'Lock listed',
      hint: 'Unlocking writes into the save item progress; items missing from the save get a new entry. Confirm in-game after editing (a backup is taken automatically).',
      unreadable: 'Save structure cannot be parsed; unlock editing disabled',
      cat: {
        all: 'All',
        weapons: 'Weapons & skills',
        mutations: 'Mutations',
        aspects: 'Aspects',
        skins: 'Skins',
        heads: 'Heads',
        meta: 'Permanent upgrades'
      }
    }
  },
  pbz: {
    tabs: {
      resources: 'Resources',
      records: 'Records',
      progress: 'Progress',
      codex: 'Codex',
      nightmareRuns: '66-Day'
    },
    codex: {
      risk:
        'Enemy codex lives in account-wide __Advanced__; books and memory flowers live in the selected run slot InventoryInfos. Quit the game fully and rely on auto-backup. Unlocking does not guarantee achievements or HP rewards.',
      unavailable: 'This save has no parseable account codex data (missing valid __Advanced__ JSON)',
      noSlot: 'No editable run slot',
      slot: 'Run slot',
      slotDirty: 'The current slot has unsaved edits; switching will discard them. Continue?',
      catEnemies: 'Enemies',
      catBooks: 'Books',
      catMemories: 'Memories',
      memoryHint:
        'Memory flowers are shown as a flower/remnant tree you can expand and toggle individually. Note: this only writes the collected state. Filling it here does NOT trigger the in-game unlock animation or max-HP reward, which usually requires actually completing the memory in-game.',
      bookHint:
        'Each "book" row is whether you own that book (whether it shows in the archive); expand it to toggle each page individually. The page count matches the pips next to the in-game title. Book and pages are separate save keys; unlocking a whole book also grants all its pages.',
      discoveredProgress: 'Discovered {0}/{1}',
      revealedProgress: 'Revealed {0}/{1}',
      ownedProgress: 'Collected {0}/{1}',
      pageProgress: '{0}/{1} pages',
      petalProgress: '{0}/{1} remnants',
      filterPlaceholder: 'Filter by name, map, or ID',
      filterAll: 'All statuses',
      filterMissing: 'Missing',
      filterDiscoveredOnly: 'Discovered, not revealed',
      filterComplete: 'Complete',
      filterOwned: 'Collected',
      filterUnowned: 'Missing',
      mapAll: 'All maps',
      kindAll: 'All kinds',
      kindBoss: 'Boss',
      kindNormal: 'Normal',
      kindBook: 'Book',
      kindPage: 'Page',
      kindFlower: 'Memory flower',
      kindPetal: 'Remnant',
      name: 'Name',
      id: 'ID',
      kind: 'Kind',
      map: 'Map',
      discovered: 'Discovered',
      revealed: 'Revealed',
      owned: 'Owned',
      empty: 'No matching entries',
      unlockAll: 'Unlock all (discover + reveal)',
      unlockAllBooks: 'Collect all books and pages',
      unlockAllMemories: 'Collect all memory flowers and remnants',
      unlockDiscovered: 'Mark all discovered',
      unlockRevealed: 'Mark all revealed',
      clearDiscovered: 'Clear all discovered',
      clearRevealed: 'Clear all revealed',
      clearBooks: 'Clear all books and pages',
      clearMemories: 'Clear all flowers and remnants',
      confirmTitle: 'Confirm',
      confirm: 'Confirm',
      cancel: 'Cancel',
      unlockAllConfirm:
        'This writes every catalog enemy into discovered and revealed lists. It may change codex/collection UI. Continue?',
      unlockAllBooksConfirm:
        'Writes every catalog book and page into this run slot InventoryInfos. Unlocking a book also grants its pages. Continue?',
      unlockAllMemoriesConfirm:
        'Writes every memory flower and remnant into this run slot. Unlocking a flower also grants its remnants. Continue?',
      unlockDiscoveredConfirm: 'Mark every catalog enemy as discovered. Continue?',
      unlockRevealedConfirm: 'Mark every catalog enemy as revealed. Continue?',
      clearDiscoveredConfirm: 'Clear the entire discovered list. Continue?',
      clearRevealedConfirm: 'Clear the entire revealed list. Continue?',
      clearBooksConfirm: 'Delete every catalog book and page from this run slot. Continue?',
      clearMemoriesConfirm: 'Delete every catalog flower and remnant from this run slot. Continue?',
      unlockedAll: 'Unlocked all enemy codex entries (discover + reveal)',
      unlockedAllBooks: 'Collected all books and pages',
      unlockedAllMemories: 'Collected all memory flowers and remnants',
      unlockedDiscovered: 'Marked all as discovered',
      unlockedRevealed: 'Marked all as revealed',
      clearedDiscovered: 'Cleared discovered list',
      clearedRevealed: 'Cleared revealed list',
      clearedBooks: 'Cleared books and pages',
      clearedMemories: 'Cleared flowers and remnants'
    },
    progress: {
      cycleDisplay: 'Cycle (week N)',
      cycleHint:
        'Read-only. UI estimates week as max(CycleCount, CycleRecords count)+1 (after a clear, CycleCount often stays 0). In-game “week N” is not driven by editing CycleCount; writing it does not change the week. CycleRecords are never edited.',
      hasGameTime: 'Total game time',
      currentCycleGameTime: 'Current cycle game time',
      gameTimeHint: 'Total game time and current-cycle game time are saved separately. After NG+, the two values can differ.',
      hours: 'h',
      minutes: 'm',
      seconds: 's',
      cycleRecordsReadonly: '{0} historical cycle record(s) (read-only)',
      empty: 'This slot has no PBZGameSystem progress block',
      gameTimeDisabled: 'Game-time fields are missing; cannot edit'
    },
    records: {
      diedTimes: 'Total deaths',
      heyboxHint:
        'Dirty slots are rewritten as Oodle stored blocks (algo=2, no real compression). Oodle-only viewers (e.g. HeyBox) generally parse them. This is still not the game’s compressor — keep a pre-edit backup.',
      bossName: 'Boss',
      bossId: 'ID',
      difficulty: 'Difficulty key',
      deathCount: 'Deaths to boss',
      defeated: 'Defeated',
      yes: 'Yes',
      no: 'No',
      empty: 'No editable boss records in this slot',
      bestTime: 'Best time',
      bestTimeMissing: '—',
      difficultyRisk:
        'Changing boss record difficulty may affect in-game or HeyBox display. Back up your save first.'
    },
    resources: {
      warning:
        'Only build 26266538 has been verified. Fully quit the game before editing; Steam Cloud may roll back changes. This is an unofficial tool for single-player use only.',
      slot: 'Internal slot',
      slotDirty:
        'Changes in the current slot will remain and will be written together when you save. Switch slots?',
      deleteNightmareTitle: 'Delete 66-days / NightmareRun slots',
      deleteNightmareHint:
        'Remove in-game 66-days (NightmareRun) slots from the PBZSaveGame.sav container. AutoSave / ManualSave are kept. Saving still uses the host auto-backup flow.',
      deleteNightmareSlots: 'Will delete: {0}',
      deleteNightmareOne: 'Delete this slot',
      deleteNightmareButton: 'Delete all 66-days slots',
      deleteNightmareConfirmButton: 'Delete',
      deleteNightmareOneConfirm:
        'This removes {0} from the save container and deletes that slot’s NightmareCycleStart_* / NightmareLineStart_* snapshots. If Continue Game still points at this slot, it is rewritten to a remaining slot. Other 66-days slots, AutoSave, and ManualSave are kept. This cannot be undone except from a backup. Continue?',
      deleteNightmareConfirm:
        'This removes every 66-days / NightmareRun slot from the save container and deletes matching NightmareCycleStart_* / NightmareLineStart_* snapshots. If Continue Game still points at a deleted slot, it is rewritten to a remaining Auto/Manual slot. AutoSave and ManualSave are not deleted. This cannot be undone except from a backup. Continue?',
      deleteNightmareDone: 'Removed {0} 66-days slot(s) (click Save to write to disk)',
      deleteNightmareFailed: 'Failed to delete 66-days slots',
      deleteNightmareEmpty: 'This save has no 66-days / NightmareRun slots',
      dust: 'Dust',
      weaponMaterials: 'Weapon Upgrade Materials',
      consumables: 'Growth',
      snapSoulMaterials: 'Snap-Soul Materials',
      mainWeapons: 'Main weapons',
      phantomWeapons: 'Phantom weapons',
      accessories: 'Accessories',
      equipmentRisk:
        'Warning: editing main weapons / phantom weapons / accessories may corrupt the save or cause odd behavior. Effects are not verified item-by-item. Fully quit the game first and always keep a backup (SaveSmith backup or your own copy).',
      addItem: 'Add item',
      addEquipment: 'Add equipment',
      addTitle: 'Add item',
      addEquipmentTitle: 'Add equipment',
      addSearchPlaceholder: 'Filter by name or ID (leave empty to browse all)',
      amount: 'Amount',
      level: 'Upgrade level',
      catalogMaxLevel: 'Catalog max',
      cancel: 'Cancel',
      confirm: 'Add',
      addExistingHint:
        'This item already exists. Confirming will increase its amount without creating a duplicate record.',
      addNewHint: 'Confirming will create a new item record.',
      addExistingEquipmentHint:
        'This equipment already exists. Confirming keeps the higher upgrade level without creating a duplicate.',
      addNewEquipmentHint:
        'Confirming will create a new unique equipment record (quantity is always 1).',
      thresholdRiskHint:
        'Cumulative threshold items (black stone / amber, etc.): editing amounts usually does not crash, but permanent bonuses typically do not apply (the game may track progress elsewhere). Edit at your own risk.',
      equippedRefuseDelete:
        'That weapon is currently equipped. Unequip or switch it in-game before deleting.',
      delete: 'Delete',
      deleteTitle: 'Delete item',
      deleteConfirm: 'Remove “{0}” ({1}) from the inventory? The record will be deleted entirely.',
      deleteEquipmentConfirm:
        'Delete equipment “{0}” ({1})? The record will be removed entirely. Confirm you have a backup first.',
      actions: 'Actions',
      materials: 'Materials',
      filterPlaceholder: 'Filter by item name or raw ID',
      setAll9999: 'Set all existing materials to 9999',
      empty: 'No existing items or no filter matches',
      name: 'Generic name',
      id: 'ID',
      current: 'Current',
      max: 'Historical max',
      target: 'Target',
      materialName: 'Material {0}',
      unknownItem: 'Unknown item'
    }
  },
  bxp: {
    tabs: {
      resources: 'Resources',
      wiki: 'Encyclopedia'
    },
    resources: {
      hint: 'Edits current town balances only (gold / wheat / wood / stone), not lifetime totals. Quit the game fully before saving.',
      money: 'Gold',
      rice: 'Wheat',
      wood: 'Wood',
      stone: 'Stone'
    },
    wiki: {
      risk:
        'Unlocks ball, passive, and combination discovery counters only — not the enemy bestiary. May affect achievements/collection UI. Quit the game first; main and backup saves are patched together. Steam Cloud may roll back edits.',
      progress: 'Balls {0}/{1} · Passives {2}/{3} · Combo cells {4}/{5}',
      unlockAll: 'Unlock encyclopedia',
      unlockConfirm:
        'Mark undiscovered balls, passives, and combination cells as discovered (existing positive values kept). Continue?',
      confirmTitle: 'Confirm',
      confirm: 'Confirm',
      cancel: 'Cancel',
      unlocked: 'Updated {0} encyclopedia counters'
    }
  },
  r2ira: {
    tabs: {
      resources: 'Resources',
      favorability: 'Favorability',
      codex: 'Codex'
    },
    resources: {
      hint: 'All protagonist base stats are editable; missing keys are created on save. On-screen values may include temporary round buffs. Quit the game first; Steam Cloud may roll back.',
      Stamina: 'Physique',
      Wisdom: 'Wisdom',
      Charm: 'Charm',
      Morality: 'Morality',
      CapacityForLiquor: 'Alcohol tolerance',
      Execution: 'Action points',
      Money: 'Money',
      Pressure: 'Pressure'
    },
    favorability: {
      hint: 'Favor for characters in the current save slot; missing keys are created on save. Fill all writes 999. Quit the game first.',
      fillAll: 'Fill all',
      MMFavorability: 'Younger sister',
      BZPFavorability: 'Landlady',
      LBNFavorability: 'Shop owner',
      LQTFavorability: 'Li Qingtong',
      XFPFavorability: 'Rich girl',
      XXGFavorability: 'Vampire',
      WDLYFavorability: 'Company boss',
      ZXSNFavorability: 'Mysterious girl',
      DBNFavorability: 'Lender',
      MSFavorability: 'Secretary',
      PZFavorability: 'Penzai',
      XJMFavorability: 'Footbath girl',
      LJFavorability: 'Li Jiujiu',
      NAMFavorability: 'Female masseuse'
    },
    codex: {
      unlockAll: 'Unlock all codex stories',
      unlocked: 'Full unlock enabled',
      locked: 'Full unlock disabled'
    }
  },
  lc2: {
    tabs: {
      gems: 'Soul stones'
    },
    gems: {
      hint: 'Soul stones only. Main affix lists come from the game table: each main affix belongs to one shape. Sub affixes ignore shape, so triangle, square, and circle stones can take any of those affixes. Hexagons have no sub affix; the game removes one. … in a description is the number the game fills in from the stone level. Changing shape swaps the main affix when the current one does not belong there, and keeps the sub affix. The game keeps hexagons at 1 and every other stone at 5; sheet values of 10, 15, and 20 are rewritten back down. A value already above the cap is kept until you change it. Max all levels writes that cap onto every stone. Changing shape or deleting unequips the stone and does not rewrite the weapon socket. Hexagon and Ancient stones can be granted again by tasks. Quit the game first; Steam Cloud may roll back.',
      search: 'Search affixes',
      allShapes: 'All shapes',
      shape: 'Shape',
      equip: 'Socket',
      equipped: 'Equipped',
      unequipped: 'Unequipped',
      allEquip: 'Any socket',
      hexNoSub: 'Hexagons have no sub affix. The game removes one.',
      main: 'Main affix',
      sub: 'Sub affix',
      level: 'Level',
      hash: 'Id',
      none: 'None',
      add: 'Add',
      fillLevels: 'Max all levels',
      fillLevelsConfirm: 'Set every soul stone main and sub affix to the level the game keeps? Hexagons become 1, and the rest become 5. Higher values are lowered.',
      edit: 'Edit',
      delete: 'Delete',
      deleteConfirm: 'Delete this soul stone? Sockets holding it will be emptied.',
      confirmTitle: 'Confirm',
      confirm: 'OK',
      cancel: 'Cancel',
      empty: 'This slot has no soul-stone list, so stones cannot be added.',
      count: '{0}'
    },
    shapes: {
      triangle: 'Triangle',
      square: 'Square',
      circle: 'Circle',
      hexagon: 'Hexagon'
    }
  },
  error: {
    EMPTY_SERIALIZE: 'Serialize produced an empty or invalid payload; write aborted',
    UNKNOWN_ACTION: 'Unknown action: {0}',
    URL_NOT_ALLOWED: 'This URL is not allowed',
    MISSING_FIELD: 'Save is missing field {0}; format incompatible',
    UNIT_INDEX: 'Invalid unit index: {0}',
    PILOT_TAKEN: 'Pilot already assigned (unit #{0})',
    DEPLOYED_NO_PILOT:
      'Deployed unit(s) missing pilot (#{0}); assign a pilot before saving or the game will crash',
    DECRYPT_FAILED: 'Cannot decrypt save (key not adapted or file corrupted)',
    UNSUPPORTED_VERSION: 'Unsupported save version: {0}',
    PARSE_FAILED: 'Failed to parse save: {0}',
    SERIALIZE_FAILED: 'Failed to serialize save: {0}',
    INVALID_NAME: 'Invalid character name (length {0})',
    INVALID_SILVER: 'Invalid silver field',
    INVALID_AMOUNT: 'Invalid currency amount (CID {0})',
    INVALID_STACK: 'Invalid stack count (CID {0})',
    INVALID_POSITION: 'Position {0} is not a finite number',
    UNKNOWN_TEAM_CID: 'Team page {0} uses unknown character CID {1}',
    INVALID_NICK_NAME: 'Invalid Mercenary Crew name ({0} bytes; required, no spaces, max 32 bytes)',
    INVALID_PLAY_TIME: 'Invalid playtime: {0}',
    COLLECTION_LENGTH:
      'Collection {0} length {1} is shorter than catalog {2}; refusing rewrite',
    LIFE_OVER_MAX: 'Current life {0} exceeds max {1}',
    MANA_OVER_MAX: 'Current mana {0} exceeds max {1}',
    ENCRYPT_FAILED: 'Failed to encrypt save: {0}',
    INVALID_FORMAT: 'Invalid save format: {0}',
    OUT_OF_RANGE: 'Value out of range: {0}',
    INVALID_STATE: 'Invalid save state: {0}',
    INVALID_FIGHTER: 'Fighter {1} (#{0}) is outside the editable range: {2}',
    INVALID_ITEM: 'Item {1} (#{0}) has a stat outside the editable range: {2}',
    INVALID_JSON: 'Invalid JSON in {0}',
    BC_LEVEL: 'Invalid level (must be an integer ≥ 1): {0}',
    BC_SCALAR: 'Invalid value for field {0}: {1}',
    BC_INV_DUP: 'Duplicate inventory item ID: {0}',
    BC_EQUIP_ORPHAN: 'Equipped {0} is not in inventory: {1}',
    CHECKSUM_MISMATCH: 'Checksum mismatch: {0}',
    FFR_MONEY: 'Invalid Gil: {0}',
    FFR_ITEM_NUM: 'Invalid qty for item {0}: {1}',
    FFR_GVAS: 'GVAS structure is corrupt; refusing save',
    PBZ_INVALID_BLOCK: 'Invalid PBZS block: {0}',
    PBZ_AUTH_FAILED:
      'PBZS authentication failed: the game may have updated or the save is corrupted; write rejected',
    PBZ_INVALID_CONTAINER: 'Invalid PBZS container: {0}',
    PBZ_UNSUPPORTED_COMPRESSION: 'Slot {0} uses an unsupported compression format',
    PBZ_DECOMPRESSION_FAILED: 'Failed to decompress slot {0}',
    PBZ_SLOT_READ_ONLY: 'Slot {0} is read-only',
    PBZ_INVALID_JSON: 'Slot {0} contains invalid JSON',
    PBZ_INVALID_EDIT: 'Invalid PBZ edit: {0}',
    PBZ_NO_EDITABLE_SLOTS: 'No editable AutoSave/ManualSave/NightmareRun slots',
    PBZ_EMPTY_CONTAINER: 'Deletion would leave the container with no slots; refused',
    PBZ_INVALID_SLOT: 'Invalid slot name: {0}',
    PBZ_DUPLICATE_SLOT: 'Duplicate slot: {0}',
    PBZ_INVALID_SELECTION: 'Invalid selected slot: {0}',
    PBZ_INVALID_DOCUMENT: 'Invalid document in slot {0}',
    PBZ_INVALID_PLAYER: 'Slot {0} has no valid Player',
    PBZ_INVALID_DUST: 'Invalid Dust in slot {0}',
    PBZ_INVALID_INVENTORY: 'Invalid Inventory in slot {0}',
    PBZ_INVALID_INVENTORY_INFOS: 'Invalid InventoryInfos in slot {0}',
    PBZ_INVALID_MATERIAL: 'Invalid material {1} in slot {0}',
    PBZ_INVALID_MATERIAL_AMOUNT: 'Invalid current amount for material {1} in slot {0}',
    PBZ_INVALID_MATERIAL_MAX: 'Invalid historical max for material {1} in slot {0}',
    PBZ_INVALID_CYCLE_COUNT: 'Invalid CycleCount in slot {0}',
    PBZ_INVALID_GAME_TIME: 'Invalid game time in slot {0}',
    PBZ_INVALID_BOSS_BEST_TIME: 'Invalid boss best time in slot {0}: {1}',
    PBZ_INVALID_EQUIPMENT: 'Invalid equipment record in slot {0}: {1}',
    PBZ_BOSS_DIFFICULTY_UNKNOWN: 'Invalid difficulty: {0}',
    PBZ_BOSS_DIFFICULTY_MISSING: 'Boss {0} has no record on difficulty "{1}" to move',
    PBZ_BOSS_DIFFICULTY_CONFLICT:
      'Cannot move {0} from "{1}" to "{2}": target difficulty already has a record',
    BXP_BAD_HEADER: 'BALL x PIT save has an invalid header',
    BXP_BAD_TERMINATOR: 'BALL x PIT save has an invalid terminator',
    BXP_SECTION_ORDER: 'BALL x PIT save sections are out of order; write refused',
    BXP_TRAILING: 'BALL x PIT save has unexpected trailing bytes: {0}',
    BXP_FIELD_COUNT: 'Field {0} occurs an unexpected number of times: {1}',
    BXP_ARRAY_CANDIDATES: 'Unexpected array candidates near field {0}: {1}',
    BXP_TRUNCATED: 'Save truncated at offset {0}',
    BXP_INT32_RANGE: 'Integer out of int32 range: {0}',
    BXP_RESOURCE_RANGE: 'Resource {0} out of range: {1}',
    BXP_WIKI_BOUNDS: 'Invalid encyclopedia section bounds',
    BXP_WIKI_EMPTY: 'Encyclopedia section has no entries',
    BXP_COMBO_ROWS: 'Combo row count {0} does not match ball count {1}',
    BXP_COMBO_MARKER: 'Combo array is missing its format marker',
    LC2_LEVEL: 'Invalid soul stone level: {0} (this shape allows 1–{1})',
    LC2_AFFIX: 'Affix {0} is not legal on shape {1}',
    LC2_SHAPE: 'Invalid soul stone shape: {0}',
    LC2_HASH: 'Duplicate soul stone id: {0}',
    LC2_ADD: 'This save has no shape {0} stone to copy'
  }
}
