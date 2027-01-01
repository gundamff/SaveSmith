export type MessageTree = { [key: string]: string | MessageTree }

export const zh: MessageTree = {
  app: {
    brandZh: '存档酱',
    tagline: '帮你把存档敲成想要的样子'
  },
  library: {
    title: '游戏库',
    subtitle: '从下方选一个游戏，打开本地存档就能改',
    detected: '已找到存档目录',
    missing: '未找到，请手动选择',
    chooseDir: '选择存档目录',
    openGame: '打开',
    store: '商店页',
    unrecognized: '此目录不是该游戏的存档'
  },
  nav: {
    about: '关于',
    donate: '捐助',
    langZh: '中文',
    langEn: 'English'
  },
  donate: {
    title: '捐助存档酱',
    hint: '随意打赏即可，谢谢支持。国内可用微信 / 支付宝扫码；海外可用 PayPal。',
    wechat: '微信支付',
    alipay: '支付宝',
    paypal: '打开 PayPal',
    close: '关闭'
  },
  editor: {
    quitGame: '请先退出游戏再修改存档。',
    save: '保存',
    library: '返回游戏库',
    dirty: '未保存',
    unsavedConfirm: '有未保存的修改，确定离开？',
    slotUnreadable: '该槽位无法载入',
    emptySlots: '未找到存档槽位',
    restoreConfirm: '确认还原该备份？当前文件会先备份。',
    saveDir: '存档目录',
    currentSlot: '当前槽位',
    noSlot: '未载入槽位',
    busyParse: '正在解析存档…',
    busySave: '正在保存…',
    busyView: '正在加载面板…',
    backups: '备份',
    savedToast: '已保存 {0} 个文件 · {1}',
    cloudMissing: '本地已保存。没有写上 Steam 云缓存，进游戏后云存档仍可能把这次修改盖回去。',
    noChangesToast: '没有改动需要保存',
    validationFailed: '校验失败',
    saveFailed: '保存失败',
    copyDetails: '复制详情',
    copyOk: '已复制',
    copyFailed: '复制失败，请重试',
    stackTrace: '堆栈',
    close: '关闭'
  },
  diagnostics: {
    copy: '复制诊断信息',
    copied: '诊断信息已复制',
    copyFailed: '复制失败，请重试'
  },
  slots: {
    load: '载入',
    empty: '空',
    unreadable: '无法读取',
    savedAt: '保存于 {0}'
  },
  backups: {
    title: '备份',
    restore: '还原',
    delete: '删除',
    deleteConfirm: '确认删除备份 {0}？此操作不可恢复。',
    deleteFailed: '未能删除备份 {0}，文件可能仍在 backup 目录中。',
    empty: '暂无备份',
    file: '{0}',
    target: '目标 {0}'
  },
  about: {
    title: '关于',
    version: '版本 {0}',
    github: 'GitHub 仓库',
    donate: '捐赠',
    close: '关闭',
    disclaimer:
      '非官方工具。与 {0} / 《{1}》官方无任何关联、授权或合作。仅供已购买正版的玩家在本地、单机环境下学习研究。禁止用于联机或破坏多人公平。',
    disclaimerGeneric:
      '非官方工具。与各游戏官方无任何关联、授权或合作。仅供已购买正版的玩家在本地、单机环境下学习研究。禁止用于联机或破坏多人公平。'
  },
  remote: {
    regionLabel: '远程公告与更新提示',
    updateTitle: '有新版本 {0}',
    updateBody: '可到 GitHub Releases 下载便携版。基础改档仍可离线使用；本提示不会自动安装。',
    openReleases: '打开 Releases',
    dismiss: '知道了',
    announcementTitle: '公告',
    compatTitle: '兼容性提醒',
    verifiedBuilds: '已验证的 Steam build：{0}'
  },
  te: {
    tabs: {
      character: '角色',
      inventory: '物品'
    },
    character: {
      name: '名字',
      difficulty: '难度',
      life: '生命',
      mana: '魔力',
      platinum: '铂金币',
      gold: '金币',
      silver: '银币',
      copper: '铜币',
      fillMax: '生命/魔力拉满到上限',
      renameHint: '只改档内名字，不会重命名 .plr 文件（避免断开地图目录关联）。'
    },
    difficulty: {
      classic: '经典',
      mediumcore: '中核',
      hardcore: '硬核',
      journey: '旅行'
    },
    inventory: {
      hotbar: '热键栏',
      main: '主物品栏',
      armor: '装备 / 时装 / 饰品',
      picker: '选择物品',
      search: '搜索名称或 ID',
      pickerHint: '物品表共六千余种；此处最多列出 100 条，请输入关键字缩小范围。',
      colItem: '物品',
      colStack: '数量',
      hint: '点左侧名称搜索换物或清空；右侧改堆叠数量。装备栏无数量。'
    },
    item: {
      empty: '（空）'
    }
  },
  wb: {
    tabs: {
      resources: '资源',
      unlock: '解锁'
    },
    resources: {
      silver: '银币',
      silverBeforeLastRun: '上次出征前银币',
      empty: '当前存档没有可编辑的资源字段'
    },
    unlock: {
      progress: '已解锁 {0} / {1}',
      unlockAll: '全部解锁',
      clearAll: '全部清空',
      unlockedAll: '已解锁全部条目',
      cleared: '已清空可识别解锁（保留未知 ID）',
      types: {
        captain: '船长',
        crew: '船员',
        module: '舱室',
        vehicle: '载具 / 武器',
        decoPet: '装饰 / 宠物'
      }
    }
  },
  es: {
    tabs: {
      overview: '概览',
      fighters: '佣兵',
      items: '物品'
    },
    actions: {
      maxProgress: '全部佣兵拉满等级/经验',
      clearInjuries: '清除全部伤病'
    },
    overview: {
      readonlyNotice: '请先退出游戏再改档保存。',
      quitNotice: '请先退出游戏再改档保存。',
      writeDisabled: '校验未就绪，当前只能查看，无法保存改动。',
      teamName: '队名',
      gold: '金币',
      renown: '声望',
      developmentStars: '成长典籍',
      season: '赛季',
      week: '周',
      savedAt: '存档时间',
      difficulty: '难度',
      challengeTower: '挑战之塔已提交',
      yes: '是',
      no: '否'
    },
    fighters: {
      empty: '当前存档没有可编辑的佣兵',
      name: '名称',
      profession: '职业',
      level: '等级',
      experience: '经验',
      injured: '伤病',
      growthStyles: '成长风格',
      growthStylesHint: '可多选',
      equipped: '已装备遗物',
      equippedSlot: '槽位 {0}',
      equippedEmpty: '空槽',
      skills: '技能',
      skillSlot: '技能 {0}',
      injury: '伤病状态',
      injuryBattles: '剩余伤病场次',
      clearInjury: '清除伤病',
      maxProgress: '拉满等级/经验',
      birth: '出生属性',
      growthBase: '成长基数',
      career: '生涯属性',
      personality: '个性',
      aiProfile: '倾向'
    },
    items: {
      empty: '当前存档没有可编辑的物品',
      definition: '物品',
      quality: '品质',
      exceptionalRoll: '卓越随机',
      instanceId: '实例 ID',
      stats: '随机属性',
      noStats: '该物品没有可编辑的随机属性',
      statId: '属性',
      amount: '数值',
      ratio: '比例'
    }
  },
  cf: {
    actions: {
      fillResources: '一键拉满（信用/威望/星级）',
      maxUnits: '全部 +6',
      maxPilots: '全部 Lv10',
      unlockAll: '解锁全部机型与装备',
      maxCollection: '一键拉满（结局 + 收藏度）'
    },
    tabs: {
      resources: '资源',
      planets: '星球',
      formation: '编队',
      units: '机体 / 飞船',
      pilots: '驾驶员',
      unlock: '全解锁',
      collection: '图鉴'
    }
  },
  cg2: {
    actions: {
      fillResources: '一键拉满（资金/补给/威望）',
      maxCommanders: '指挥官全部拉满',
      unlockAll: '解锁全部已知项',
      maxCollection: '图鉴一键拉满'
    },
    tabs: {
      resources: '资源',
      planets: '星球',
      commanders: '指挥官',
      fleets: '舰队',
      unlock: '解锁',
      collection: '图鉴'
    }
  },
  ds: {
    tabs: {
      currency: '货币',
      items: '物品',
      characters: '角色',
      team: '编队',
      equipment: '装备',
      cooking: '料理',
      unlock: '解锁',
      cosmetics: '外观',
      world: '世界'
    },
    actions: {
      maxCurrency: '货币拉满'
    },
    cidHint:
      '添加物品/角色等需要填写游戏 CID。可在 th.gl 龙之剑数据库查询名称与 CID（角色、物品、料理等）。',
    cidHintLink: '打开 th.gl 数据库'
  },
  ac8: {
    tabs: {
      resources: '资源',
      progress: '进度 / 周目',
      aircraft: '机体',
      skins: '涂装',
      emblems: '徽章',
      assault: '突击记录',
      missions: '任务评级'
    },
    hint: {
      quitAndCloud: '请先完全退出游戏，并暂时关闭 Steam 云同步，再改档保存。'
    },
    resources: {
      currentMrp: '当前 MRP',
      totalMrp: '累计 MRP（TotalMRP）',
      syncTotal: '把累计 MRP 设为等于当前 MRP'
    },
    progress: {
      hint: '「开启通关权限」写入通关旗标、Ace（含 MenuMiscFlag）、Free Mission / 机库情境 1–31，并补齐对应任务记录；不改任务光标，也不灌 100% 涂装/徽章（请用对应分页的「解锁当前列表」）。「伪二周目」额外把最近完成/游玩任务 ID 置 0。ADFX 等 DLC 机体进战役需 CompletionCount≥1。',
      missionIdWarn: '不要把「最近完成/游玩任务 ID」手动调到 30 或 31——游戏会按光标续关，缺少完整通关记录时容易卡关。若已卡住，请用「伪二周目」把光标重置为 0。',
      completionCount: '通关次数 (CompletionCount)',
      lastCompleted: '最近完成任务 ID',
      lastPlayed: '最近游玩任务 ID',
      featureFlags: '功能旗标 FeatureFlagMask',
      freeMissions: 'Free Mission 已解锁',
      hangarSituations: '机库情境已解锁',
      treeNodes: '科技树节点已解锁',
      skins: '涂装已解锁',
      emblems: '徽章已解锁',
      medals: '勋章已解锁',
      aceUnlock: 'Ace 难度 UnlockData',
      yes: '是',
      no: '否'
    },
    actions: {
      postCampaignUnlocks: '开启通关权限（不重置故事）',
      pseudoNgPlus: '伪二周目（重置故事 + 通关权限）'
    },
    lists: {
      searchId: '搜索 ID',
      searchName: '搜索名称或 ID',
      onlyLocked: '只看未解锁',
      unlockVisible: '解锁当前列表',
      lockVisible: '锁定当前列表',
      id: 'ID',
      name: '名称',
      unlocked: '已解锁',
      owned: '已拥有',
      skinsHint: '按名称搜索，开关控制是否解锁。当前列表「解锁」一次整树写入（对齐参考编辑器 Check All）。',
      skinsDlcWarn:
        '「解锁当前列表」会写入全部涂装，其中包括 F-14A & Skin Set、Customizable Cosmetic Set，以及 Su-30SM / ADFX-02 的通行证涂装。账号没有对应下载内容时，游戏读档会提示无法读取此保存资料中使用的下载内容。出现该提示时不要确认重置，先退出游戏并恢复备份。',
      emblemsHint: '按名称搜索，开关控制是否解锁。当前列表「解锁」一次整树写入（对齐参考编辑器 Check All）。',
      aircraftHint:
        '勾选拥有时同步该机体的科技树节点和前置零件，并自动解锁 SP1（机库购买行为）。SP2/SP3 可单独勾选；「解锁当前列表」会跳过任务租借机和尚未拥有的权益机体（F-14A / Su-30SM / ADFX-02），打开其余机体的全部特殊武器，并解锁整棵科技树（含零件节点）。已拥有的权益机体仍可单独开关。',
      assaultHint:
        '突击记录对应战役王牌。开关写入 OwnedAssaultRecords；「解锁当前列表」一次整树写入。Acrobates 为 ID 49。',
      spWeapons: '特殊武器',
      missionOnly: '任务租借机（科技树不卖）',
      entitlement: '权益机体（需对应 DLC / 通行证，全解锁不会自动写入）'
    },
    missions: {
      hint: '只能改已经打过的关的评级；没有记录的关无法凭空加上。',
      id: '任务',
      lastRank: '最近评级',
      noRecord: '无记录',
      allS: '已有记录全部 S'
    }
  },
  bc: {
    tabs: {
      overview: '概览',
      character: '角色',
      inventory: '背包',
      tarot: '塔罗'
    },
    hint: {
      quitAndCloud: '请先完全退出游戏，并暂时关闭 Steam 云同步，再改档保存。',
      mirrorRestoresVitals:
        '生命之镜读档会回满生命 / 魔力并补满治疗次数，改下面三项进游戏无效。若要提高上限，请改「生命/魔力升级碎片」。'
    },
    overview: {
      version: '存档版本',
      saveDate: '保存时间',
      playTime: '游戏时长（秒）'
    },
    character: {
      playerId: '角色 ID',
      level: '等级',
      experienceCurrent: '当前经验',
      healthUpgradeFragmentCount: '生命升级碎片',
      manaUpgradeFragmentCount: '魔力升级碎片',
      atkBonusUpgradeCount: '攻击加成次数',
      defBonusUpgradeCount: '防御加成次数',
      currentHealth: '当前生命（读档回满）',
      currentMana: '当前魔力（读档回满）',
      currentHealChargesCount: '治疗次数（读档回满）',
      currentTheHermitDeathDefianceCount: 'Hermit 免死次数'
    },
    inventory: {
      items: '背包物品',
      equipment: '已装备',
      weapon: '武器',
      spell: '副武器 / 法术',
      skin: '外观',
      charmSlot: '护符槽 {0}',
      empty: '（空）',
      emptyList: '背包为空',
      colSlot: '槽位',
      colId: 'ID',
      colName: '名称',
      colActions: '操作',
      colCategory: '类型',
      add: '添加',
      remove: '移除',
      addPlaceholder: '搜索物品名称或 ID…',
      typeFilter: '类型',
      catAll: '全部',
      catAllAddable: '全部可添加',
      addAll: '一键添加全部{0}',
      addedAll: '已添加 {1} 个{0}',
      addedAllNone: '背包已有全部{0}，无需再加',
      addableOnlyHint: '添加仅含武器 / 护符 / 魔导器 / 外观；线索与钥匙不提供添加。护符槽下拉只显示已拥有的护符——可先「一键添加全部护符」。',
      cat: {
        weapon: '武器',
        spell: '魔导器',
        charm: '护符',
        skin: '外观',
        clue: '线索',
        key: '钥匙',
        other: '其他'
      },
      needCatalog: '名称表未就绪：请在开发机运行抽表脚本生成 catalog/items.json 后再编辑背包。',
      noWorldSync: '不会同步世界拾取状态：添加的物品可能在原获取点被再次捡到。',
      readonlyHint: '名称表未就绪时只读；未收录 ID 显示原始字符串。'
    },
    tarot: {
      hint: '解锁塔罗奥秘卡牌，并一键完成救赎之道（任务 + 新能力）。不改世界拾取与 PLAYERPREFS。',
      needCatalog: '塔罗目录未就绪：请先生成 catalog/arcana.json 与 catalog/mercy.json。',
      cards: '塔罗奥秘',
      unlockAll: '一键解锁全部奥秘',
      unlockedAll: '已解锁 {0} 张奥秘',
      unlockedAllNone: '奥秘已全部解锁',
      mercy: '救赎之道',
      mercyProgress: '任务 {0}/{1} · 新能力 {2}/{3}',
      completeMercy: '一键完成全部救赎之道',
      mercyDone: '新完成 {0} 项救赎之道任务（并解锁对应新能力）',
      mercyDoneNone: '救赎之道已全部完成',
      colNum: '编号',
      colName: '角色',
      colSpell: '魔导器',
      colStatus: '状态',
      statusOn: '已解锁',
      statusOff: '未解锁'
    }
  },
  ffr: {
    tabs: {
      records: '记录',
      status: '角色',
      items: '物品',
      visions: '幻象',
      maps: '地图',
      bestiary: '图鉴',
      journal: '日志',
      artifacts: '神器'
    },
    hint: {
      quitAndCloud: '请先完全退出游戏，并暂时关闭 Steam 云同步，再改档保存。'
    },
    records: {
      gil: 'Gil（currentMoney）',
      playTime: '游戏时长（秒）',
      winNum: '战斗胜利次数'
    },
    status: {
      unitId: '单位 ID',
      name: '角色',
      experience: '经验',
      hp: 'HP',
      mp: 'MP',
      weapon: '武器',
      armor: '防具',
      vision: '幻象',
      equipHint: '武器/防具按角色职业过滤（例如菲娜只能选弓）；幻象仅列出存档已有项。乱装异类武器可能导致游戏崩溃。'
    },
    items: {
      id: '物品 ID',
      name: '名称',
      num: '数量',
      add: '添加 / 覆盖数量',
      pick: '选择物品'
    },
    visions: {
      id: '幻象 ID',
      name: '名称',
      awakening: '觉醒',
      synchroSum: '同步点合计',
      actions: '操作',
      maxSynchro: '同步点拉满'
    },
    maps: {
      mapId: '地图 ID',
      name: '名称',
      known: '已知',
      visited: '已访问',
      cleared: '已通关'
    },
    bestiary: {
      filter: '搜索 ID / 名称',
      id: 'SaveId',
      name: '名称',
      defeat: '击败数',
      analyzed: 'Libra',
      yes: '已扫描',
      no: '未扫描',
      actions: '操作',
      libra: 'Libra',
      libraAll: '全部 Libra 扫描'
    },
    journal: {
      storyReadonly: '主线 Progress 旗标共 {0} 项，只读（防坏档）。',
      safeHint: '本页不提供「删除」任务/委托。侧栏备份列表的「删除」只删本地备份文件，不会改存档内容。',
      quests: '任务板',
      questsReadonly: '任务交付数量只读：改数量/进度极易让游戏卡死或崩溃。',
      questId: '任务 ID',
      deliveryId: '交付 ID',
      quantity: '交付数量',
      requests: '委托',
      requestsReadonly: '委托进度只读（同上）。',
      requestId: '委托 ID',
      progress: '进度索引',
      colosseum: '斗技场',
      coloId: '战 ID',
      clearCount: '通关次数',
      shops: '商店限购（只读表；用快捷动作补货）',
      shopsHint: '点工具栏「商店限购重置」把 CurrentBuyNum 清零。',
      shopId: '店',
      itemId: '物品',
      bought: '已购',
      maxOrder: '上限'
    },
    artifacts: {
      missing: '当前存档没有 artifactList（未获得神器时游戏可能不写入该字段）。获得至少一个神器后再来编辑。',
      id: '物品 ID',
      name: '名称',
      active: '启用',
      add: '添加神器'
    },
    actions: {
      maxMoney: 'Gil 拉满',
      unlockGear: '补全装备/消耗品',
      unlockVisions: '补全幻象列表',
      materialsPack: '材料包（精金/石板/魔石/钥匙）',
      revealMaps: '地图全知/已访问',
      libraAll: '图鉴全部 Libra',
      restockShops: '商店限购重置',
      resetChests: '重置已开宝箱'
    }
  },
  dc: {
    tabs: {
      resources: '资源',
      blueprints: '蓝图解锁',
      unlock: '解锁',
      runes: '符文'
    },
    resources: {
      deathMoney: '金币',
      deathCells: '细胞',
      bossCells: 'Boss起源细胞（难度）',
      heroSkin: '皮肤',
      heroHeadSkin: '头部皮肤',
      bossRush: 'Boss Rush 解锁',
      field: '字段',
      idx: '序号',
      unlock: '解锁',
      unreadable: '存档结构无法解析，仅可查看原始文件'
    },
    difficulty: {
      normal: '普通',
      hard: '困难',
      veryHard: '超难',
      expert: '专家',
      nightmare: '噩梦',
      hell: '地狱'
    },
    bossRush: {
      unlockedGameMode: '游戏模式',
      basementUnlock: '基座',
      capUnlock: '披风',
      pantUnlock: '裤子',
      skirtUnlock: '腰带',
      skullUnlock: '头盔',
      topUnlock: '铠甲',
      weaponUnlock: '武器',
      materialUnlock: '材料'
    },
    blueprints: {
      name: '物品',
      itemId: '物品 ID',
      unlocked: '已解锁',
      isNew: '新获得',
      investedCells: '投入细胞',
      unreadable: '存档结构无法解析，无法编辑解锁'
    },
    runes: {
      name: '符文',
      unlocked: '已解锁',
      unlockAll: '全部解锁',
      clearAll: '全部清除',
      hint: '符文为永久升级，名称取自游戏本体本地化；修改后请进游戏确认（改前会自动备份）。',
      unreadable: '存档结构无法解析，无法编辑符文'
    },
    unlock: {
      name: '名称',
      kind: '类型',
      search: '搜索名称 / ID',
      unlocked: '已解锁',
      unlockVisible: '解锁当前列表',
      clearVisible: '锁定当前列表',
      hint: '解锁会写入存档的物品进度；存档里没有的物品会新增条目。修改后请进游戏确认（改前会自动备份）。',
      unreadable: '存档结构无法解析，无法编辑解锁',
      cat: {
        all: '全部',
        weapons: '武器与技能',
        mutations: '变异',
        aspects: '形态',
        skins: '皮肤',
        heads: '头饰',
        meta: '永久升级'
      }
    }
  },
  pbz: {
    tabs: {
      resources: '资源',
      records: '战绩',
      progress: '进度',
      codex: '图鉴',
      nightmareRuns: '66天'
    },
    codex: {
      risk:
        '敌人图鉴写在账号槽 __Advanced__；书籍与记忆之花写在当前周目槽 InventoryInfos。修改前请完全退出游戏并依赖自动备份。点亮不保证成就/血量奖励一并生效。',
      unavailable: '当前存档没有可解析的账号图鉴数据（缺少合法 __Advanced__ JSON）',
      noSlot: '没有可编辑的周目槽',
      slot: '周目槽',
      slotDirty: '当前槽有未保存修改，切换将丢失这些修改。继续？',
      catEnemies: '敌人',
      catBooks: '书籍',
      catMemories: '记忆',
      memoryHint:
        '记忆之花按花/残片层级展示，可展开后单独勾选。注意：这里只写入收集状态，直接改满不会触发游戏内的点亮动画与最大生命值奖励——该奖励通常要在游戏内实际完成对应记忆才会结算。',
      bookHint:
        '每行「书」代表是否拥有该书（决定它是否出现在读物列表）；展开后是该书的每一页，可单独勾选，页数与游戏内标题旁的页格一致。书与页在存档里是各自独立的键，点亮整本书会连带补齐全部页。',
      discoveredProgress: '已发现 {0}/{1}',
      revealedProgress: '已揭示 {0}/{1}',
      ownedProgress: '已收集 {0}/{1}',
      pageProgress: '{0}/{1} 页',
      petalProgress: '{0}/{1} 片',
      filterPlaceholder: '按名称、地图或 ID 筛选',
      filterAll: '全部状态',
      filterMissing: '未发现',
      filterDiscoveredOnly: '已发现未揭示',
      filterComplete: '已完整',
      filterOwned: '已收集',
      filterUnowned: '未收集',
      mapAll: '全部地图',
      kindAll: '全部类型',
      kindBoss: 'Boss',
      kindNormal: '普通',
      kindBook: '书',
      kindPage: '书页',
      kindFlower: '记忆之花',
      kindPetal: '残存记忆',
      name: '名称',
      id: 'ID',
      kind: '类型',
      map: '所属地图',
      discovered: '发现',
      revealed: '揭示',
      owned: '收集',
      empty: '没有匹配的条目',
      unlockAll: '点亮全部（发现+揭示）',
      unlockAllBooks: '收集全部书籍与书页',
      unlockAllMemories: '收集全部记忆之花与残片',
      unlockDiscovered: '全部标记发现',
      unlockRevealed: '全部标记揭示',
      clearDiscovered: '清除全部发现',
      clearRevealed: '清除全部揭示',
      clearBooks: '清除全部书籍与书页',
      clearMemories: '清除全部记忆与残片',
      confirmTitle: '确认操作',
      confirm: '确认',
      cancel: '取消',
      unlockAllConfirm: '将把目录内全部敌人写入发现与揭示列表。可能影响图鉴与收集进度展示，确定继续？',
      unlockAllBooksConfirm:
        '将向当前周目槽写入全部书籍与书页（InventoryInfos）。点亮书籍时会连带书页。确定继续？',
      unlockAllMemoriesConfirm:
        '将向当前周目槽写入全部记忆之花与残存记忆。点亮花朵时会连带残片。确定继续？',
      unlockDiscoveredConfirm: '将把目录内全部敌人标记为已发现。确定继续？',
      unlockRevealedConfirm: '将把目录内全部敌人标记为已揭示。确定继续？',
      clearDiscoveredConfirm: '将清空全部发现列表。确定继续？',
      clearRevealedConfirm: '将清空全部揭示列表。确定继续？',
      clearBooksConfirm: '将从当前周目槽删除目录内全部书籍与书页。确定继续？',
      clearMemoriesConfirm: '将从当前周目槽删除目录内全部记忆之花与残片。确定继续？',
      unlockedAll: '已点亮全部敌人图鉴（发现+揭示）',
      unlockedAllBooks: '已收集全部书籍与书页',
      unlockedAllMemories: '已收集全部记忆之花与残片',
      unlockedDiscovered: '已全部标记发现',
      unlockedRevealed: '已全部标记揭示',
      clearedDiscovered: '已清除发现列表',
      clearedRevealed: '已清除揭示列表',
      clearedBooks: '已清除书籍与书页',
      clearedMemories: '已清除记忆与残片'
    },
    progress: {
      cycleDisplay: '周目（第 N 周目）',
      cycleHint:
        '只读。界面按 max(CycleCount, 历史履历条数)+1 估算（通关后 CycleCount 常仍为 0）。游戏内「第 N 周目」不靠改 CycleCount 生效；强行写入对周目无益。不改 CycleRecords。',
      hasGameTime: '总游戏时间',
      currentCycleGameTime: '本周目游戏时间',
      gameTimeHint: '总游戏时间和本周目游戏时间分开保存。二周目后两者可以不同。',
      hours: '时',
      minutes: '分',
      seconds: '秒',
      cycleRecordsReadonly: '历史周目记录 {0} 条（只读）',
      empty: '当前槽没有 PBZGameSystem 进度块',
      gameTimeDisabled: '缺少游戏时间字段，无法编辑'
    },
    records: {
      diedTimes: '累计身陨',
      heyboxHint:
        '脏槽写回为 Oodle stored（algo=2，无真实压缩），小黑盒等只认 Oodle 的查看器一般可解析。仍非游戏同款压缩器——请先自备改前备份。',
      bossName: 'BOSS',
      bossId: 'ID',
      difficulty: '难度键',
      deathCount: '被击杀次数',
      defeated: '已击败',
      yes: '是',
      no: '否',
      empty: '当前槽没有可编辑的 BOSS 战绩记录',
      bestTime: '最佳用时',
      bestTimeMissing: '—',
      difficultyRisk: '修改 BOSS 战绩难度可能影响游戏内或小黑盒展示，请先备份存档。'
    },
    resources: {
      warning:
        '当前仅验证 build 26266538。修改前请完全退出游戏；Steam 云存档可能回滚修改。本工具非官方，仅限单机使用。',
      slot: '内部槽位',
      slotDirty: '当前槽的修改仍会保留，并在保存时一起写入。确定切换槽位吗？',
      deleteNightmareTitle: '删除 66 天 / NightmareRun 槽位',
      deleteNightmareHint:
        '可从 PBZSaveGame.sav 容器中删除游戏内无法删除的 66 天（NightmareRun）槽位。AutoSave / ManualSave 会保留。保存时宿主仍会按现有流程自动备份。',
      deleteNightmareSlots: '将删除：{0}',
      deleteNightmareOne: '删除这一槽',
      deleteNightmareButton: '删除全部 66 天槽位',
      deleteNightmareConfirmButton: '确认删除',
      deleteNightmareOneConfirm:
        '将从存档容器中删除 {0}，并移除这一槽对应的 NightmareCycleStart_* / NightmareLineStart_* 快照；若「继续游戏」仍指向这一槽，会改写为剩余槽。其它 66 天槽、AutoSave 与 ManualSave 会保留。此操作不可撤销，只能从备份恢复。确定继续？',
      deleteNightmareConfirm:
        '将从存档容器中删除全部 66 天 / NightmareRun 槽位，并移除对应的 NightmareCycleStart_* / NightmareLineStart_* 快照；若「继续游戏」仍指向已删槽位，会改写为剩余的 Auto/Manual 槽。AutoSave 与 ManualSave 不会删除。此操作不可撤销，只能从备份恢复。确定继续？',
      deleteNightmareDone: '已删除 {0} 个 66 天槽位（请再点保存写入磁盘）',
      deleteNightmareFailed: '删除 66 天槽位失败',
      deleteNightmareEmpty: '当前存档没有 66 天 / NightmareRun 槽位',
      dust: '意识尘埃',
      weaponMaterials: '武器强化材料',
      consumables: '养成',
      snapSoulMaterials: '铸魂材料',
      mainWeapons: '主武器',
      phantomWeapons: '影之武装',
      accessories: '饰品',
      equipmentRisk:
        '警告：编辑主武器 / 影武 / 饰品可能损坏存档或导致异常。效果未逐件验证。修改前请完全退出游戏，并务必先备份（可用本工具备份或自备副本）。',
      addItem: '添加物品',
      addEquipment: '添加装备',
      addTitle: '添加物品',
      addEquipmentTitle: '添加装备',
      addSearchPlaceholder: '筛选物品名称或 ID（可留空浏览全部）',
      amount: '数量',
      level: '强化等级',
      catalogMaxLevel: '目录上限',
      cancel: '取消',
      confirm: '确认添加',
      addExistingHint: '该物品已存在，确认后将增加现有数量，不会创建重复记录。',
      addNewHint: '确认后将创建一条新的物品记录。',
      addExistingEquipmentHint:
        '该装备已存在，确认后将按较高强化等级保留，不会创建重复记录。',
      addNewEquipmentHint: '确认后将创建一条新的装备记录（唯一件，数量为 1）。',
      thresholdRiskHint:
        '黑石/琥珀等累加阈值类：实测改数量通常不会崩溃，但永久加成等效果一般不会因此生效（游戏可能另有进度标记）。请自行决定是否修改。',
      equippedRefuseDelete:
        '该武器正在装备中。请先在游戏内卸下或更换，再删除。',
      delete: '删除',
      deleteTitle: '删除物品',
      deleteConfirm: '确定从背包删除「{0}」（{1}）吗？记录将被彻底移除。',
      deleteEquipmentConfirm:
        '确定删除装备「{0}」（{1}）吗？记录将被彻底移除。若可能坏档，请先确认已备份。',
      actions: '操作',
      materials: '材料',
      filterPlaceholder: '按物品名称或原始 ID 筛选',
      setAll9999: '已有材料全部设为 9999',
      empty: '没有已有物品或筛选无结果',
      name: '通用名称',
      id: 'ID',
      current: '当前数量',
      max: '历史最大数量',
      target: '目标数量',
      materialName: '材料 {0}',
      unknownItem: '未知物品'
    }
  },
  bxp: {
    tabs: {
      resources: '资源',
      wiki: '图鉴'
    },
    resources: {
      hint: '只改当前城镇余额（金钱/麦/木/石），不改生涯累计。请先完全退出游戏再保存。',
      money: '金钱',
      rice: '麦',
      wood: '木',
      stone: '石'
    },
    wiki: {
      risk:
        '点亮弹珠、被动与组合发现计数；不含敌人图鉴。可能影响成就/收集展示。请先退出游戏；主档与 backup 会一并写入。Steam Cloud 可能回滚。',
      progress: '弹珠 {0}/{1} · 被动 {2}/{3} · 组合格 {4}/{5}',
      unlockAll: '一键点亮图鉴',
      unlockConfirm:
        '将把未发现的弹珠、被动与组合计数标为已发现（已有正值保留）。确定继续？',
      confirmTitle: '确认操作',
      confirm: '确认',
      cancel: '取消',
      unlocked: '已点亮 {0} 处图鉴计数'
    }
  },
  r2ira: {
    tabs: {
      resources: '资源',
      favorability: '好感度',
      codex: '图鉴'
    },
    resources: {
      hint: '主角全部基础属性均可改；缺键会写入存档。界面显示可能含回合临时加成，与基数不完全一致。请先退出游戏；Steam Cloud 可能回滚。',
      Stamina: '体能',
      Wisdom: '智慧',
      Charm: '魅力',
      Morality: '道德',
      CapacityForLiquor: '酒量',
      Execution: '行动力',
      Money: '金钱',
      Pressure: '压力'
    },
    favorability: {
      hint: '当前存档槽角色好感；缺键保存时补建。一键拉满写入 999。请先退出游戏。',
      fillAll: '一键拉满',
      MMFavorability: '妹妹',
      BZPFavorability: '包租婆',
      LBNFavorability: '老板娘',
      LQTFavorability: '李青铜',
      XFPFavorability: '小富婆',
      XXGFavorability: '吸血鬼',
      WDLYFavorability: '公司老板',
      ZXSNFavorability: '神秘少女',
      DBNFavorability: '贷款人',
      MSFavorability: '秘书',
      PZFavorability: '盆栽',
      XJMFavorability: '洗脚妹',
      LJFavorability: '李啾啾',
      NAMFavorability: '女按摩师'
    },
    codex: {
      unlockAll: '解锁全部图鉴故事',
      unlocked: '已开启全解锁',
      locked: '未开启全解锁'
    }
  },
  lc2: {
    tabs: {
      gems: '灵魂石'
    },
    gems: {
      hint: '只改灵魂石。主词条下拉来自游戏词条表：每条主词条只属于一种形状。副词条不限形状，三角、方形、圆形都可以选。六边没有副词条，写上去进游戏会被清掉。描述里的…是游戏按等级填的数值。换形状时，如果当前主词条不属于新形状，会换成该形状的一条；副词条会留着。游戏实际保留的等级是六边 1、其余 5；词条表里的 10、15、20 进游戏后会被改回去。已经超出上限的原值会留着，直到你去改它。一键拉满会把每颗石头写成这个上限。改形状或删除会卸下这颗石头，不改武器孔本身的形状。六边和古代石可能被任务重新发回。请先退出游戏；Steam Cloud 可能回滚。',
      search: '搜索词条',
      allShapes: '全部形状',
      shape: '形状',
      equip: '装备',
      equipped: '已装备',
      unequipped: '未装备',
      allEquip: '不限装备',
      hexNoSub: '六边没有副词条。游戏会把六边上的副词条清掉。',
      main: '主词条',
      sub: '副词条',
      level: '等级',
      hash: '编号',
      none: '无',
      add: '新增',
      fillLevels: '一键拉满等级',
      fillLevelsConfirm: '把每颗灵魂石的主词条和副词条都调到游戏会保留的等级？六边是 1，其余是 5。已经更高的会降下来。',
      edit: '编辑',
      delete: '删除',
      deleteConfirm: '删除这颗灵魂石？已经镶上的孔会卸下。',
      confirmTitle: '确认',
      confirm: '确定',
      cancel: '取消',
      empty: '这个槽没有灵魂石列表，不能新增。',
      count: '{0} 颗'
    },
    shapes: {
      triangle: '三角',
      square: '方形',
      circle: '圆形',
      hexagon: '六边'
    }
  },
  error: {
    EMPTY_SERIALIZE: '序列化结果为空或字节无效，已拒绝写入',
    UNKNOWN_ACTION: '未知动作：{0}',
    URL_NOT_ALLOWED: '不允许打开该链接',
    MISSING_FIELD: '存档缺少字段 {0}，格式不兼容',
    UNIT_INDEX: '机体下标无效: {0}',
    PILOT_TAKEN: '驾驶员已被占用（机体 #{0}）',
    DEPLOYED_NO_PILOT: '已上阵机体缺少驾驶员（机体 #{0}），请先拖驾驶员上去再保存，否则游戏会崩溃',
    DECRYPT_FAILED: '无法解密存档（密钥未适配或文件损坏）',
    UNSUPPORTED_VERSION: '暂不支持该存档版本：{0}',
    PARSE_FAILED: '存档解析失败：{0}',
    SERIALIZE_FAILED: '存档序列化失败：{0}',
    INVALID_NAME: '角色名无效（长度 {0}）',
    INVALID_SILVER: '银币字段无效',
    INVALID_AMOUNT: '货币数量无效（CID {0}）',
    INVALID_STACK: '堆叠数量无效（CID {0}）',
    INVALID_POSITION: '坐标 {0} 不是有限数值',
    UNKNOWN_TEAM_CID: '编队页 {0} 的角色 CID {1} 不存在',
    INVALID_NICK_NAME: '佣兵团名称无效（{0} 字节；不能为空、不能含空格，最长 32 字节）',
    INVALID_PLAY_TIME: '游玩时长无效：{0}',
    COLLECTION_LENGTH: '图鉴 {0} 长度 {1} 小于目录容量 {2}，拒绝改写',
    LIFE_OVER_MAX: '当前生命 {0} 超过上限 {1}',
    MANA_OVER_MAX: '当前魔力 {0} 超过上限 {1}',
    ENCRYPT_FAILED: '存档加密失败：{0}',
    INVALID_FORMAT: '存档格式无效：{0}',
    OUT_OF_RANGE: '字段超出范围：{0}',
    INVALID_STATE: '存档状态无效：{0}',
    INVALID_FIGHTER: '佣兵 {1}（#{0}）超出可编辑范围：{2}',
    INVALID_ITEM: '物品 {1}（#{0}）词条超出可编辑范围：{2}',
    INVALID_JSON: '无法解析 JSON 文件：{0}',
    BC_LEVEL: '等级无效（须为 ≥1 的整数）：{0}',
    BC_SCALAR: '字段 {0} 数值无效：{1}',
    BC_INV_DUP: '背包存在重复物品 ID：{0}',
    BC_EQUIP_ORPHAN: '装备槽 {0} 的物品不在背包中：{1}',
    CHECKSUM_MISMATCH: '存档校验失败：{0}',
    FFR_MONEY: 'Gil 无效：{0}',
    FFR_ITEM_NUM: '物品 {0} 数量无效：{1}',
    FFR_GVAS: 'GVAS 结构已损坏，拒绝保存',
    PBZ_INVALID_BLOCK: 'PBZS 数据块无效：{0}',
    PBZ_AUTH_FAILED: 'PBZS 认证失败：可能是游戏更新或存档损坏，已拒绝写入',
    PBZ_INVALID_CONTAINER: 'PBZS 容器无效：{0}',
    PBZ_UNSUPPORTED_COMPRESSION: '槽位 {0} 使用不支持的压缩格式',
    PBZ_DECOMPRESSION_FAILED: '槽位 {0} 解压失败',
    PBZ_SLOT_READ_ONLY: '槽位 {0} 为只读',
    PBZ_INVALID_JSON: '槽位 {0} 的 JSON 无效',
    PBZ_INVALID_EDIT: 'PBZ 修改无效：{0}',
    PBZ_NO_EDITABLE_SLOTS: '没有可编辑的 AutoSave/ManualSave/NightmareRun 槽位',
    PBZ_EMPTY_CONTAINER: '删除后容器将没有剩余槽位，已拒绝',
    PBZ_INVALID_SLOT: '槽位名称无效：{0}',
    PBZ_DUPLICATE_SLOT: '存在重复槽位：{0}',
    PBZ_INVALID_SELECTION: '当前槽位选择无效：{0}',
    PBZ_INVALID_DOCUMENT: '槽位 {0} 的文档无效',
    PBZ_INVALID_PLAYER: '槽位 {0} 缺少有效 Player',
    PBZ_INVALID_DUST: '槽位 {0} 的 Dust 无效',
    PBZ_INVALID_INVENTORY: '槽位 {0} 的 Inventory 无效',
    PBZ_INVALID_INVENTORY_INFOS: '槽位 {0} 的 InventoryInfos 无效',
    PBZ_INVALID_MATERIAL: '槽位 {0} 的材料 {1} 无效',
    PBZ_INVALID_MATERIAL_AMOUNT: '槽位 {0} 的材料 {1} 当前数量无效',
    PBZ_INVALID_MATERIAL_MAX: '槽位 {0} 的材料 {1} 历史最大数量无效',
    PBZ_INVALID_CYCLE_COUNT: '槽位 {0} 的 CycleCount 无效',
    PBZ_INVALID_GAME_TIME: '槽位 {0} 的游戏时间无效',
    PBZ_INVALID_BOSS_BEST_TIME: '槽位 {0} 的 BOSS 最佳用时无效：{1}',
    PBZ_INVALID_EQUIPMENT: '槽位 {0} 的装备记录无效：{1}',
    PBZ_BOSS_DIFFICULTY_UNKNOWN: '无效的难度：{0}',
    PBZ_BOSS_DIFFICULTY_MISSING: 'BOSS {0} 没有「{1}」难度的战绩，无法改挂',
    PBZ_BOSS_DIFFICULTY_CONFLICT: '无法将 {0} 从「{1}」改到「{2}」：目标难度已有记录',
    BXP_BAD_HEADER: 'BALL x PIT 存档头无效',
    BXP_BAD_TERMINATOR: 'BALL x PIT 存档尾无效',
    BXP_SECTION_ORDER: 'BALL x PIT 存档段顺序异常，已拒绝写入',
    BXP_TRAILING: 'BALL x PIT 存档尾部长度异常：{0}',
    BXP_FIELD_COUNT: '字段 {0} 出现次数异常：{1}',
    BXP_ARRAY_CANDIDATES: '字段 {0} 附近数组候选数异常：{1}',
    BXP_TRUNCATED: '存档在偏移 {0} 处截断',
    BXP_INT32_RANGE: '整数值超出 int32：{0}',
    BXP_RESOURCE_RANGE: '资源 {0} 超出范围：{1}',
    BXP_WIKI_BOUNDS: '图鉴段边界无效',
    BXP_WIKI_EMPTY: '图鉴段缺少条目',
    BXP_COMBO_ROWS: '组合行数 {0} 与弹珠数 {1} 不一致',
    BXP_COMBO_MARKER: '组合数组缺少格式标记',
    LC2_LEVEL: '灵魂石等级无效：{0}（该形状允许 1–{1}）',
    LC2_AFFIX: '词条 {0} 不能用在形状 {1} 上',
    LC2_SHAPE: '灵魂石形状无效：{0}',
    LC2_HASH: '灵魂石编号冲突：{0}',
    LC2_ADD: '这个存档没有形状 {0} 的石头，不能照着新增'
  }
}
