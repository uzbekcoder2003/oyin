export type Language = 'uz' | 'ru' | 'en';

export const LANGUAGE_LABELS: Record<Language, string> = {
  uz: 'OʻZ',
  ru: 'РУ',
  en: 'EN',
};

export const LANGUAGE_FULL_NAMES: Record<Language, string> = {
  uz: 'Oʻzbekcha',
  ru: 'Русский',
  en: 'English',
};

export interface Translations {
  // Menu
  highScore: string;
  stagesCleared: string;
  totalKills: string;
  tagline: string;
  onePlayer: string;
  twoPlayers: string;
  playGame: string;
  levelSelect: string;
  settings: string;
  howToPlay: string;
  credits: string;
  controlsHintP1: string;
  controlsHintP2: string;

  // HUD
  lives: string;
  respawn: string;
  down: string;
  inf: string;
  grn: string;
  kills: string;
  best: string;
  warning: string;
  phase: string;
  pauseAria: string;
  muteAria: string;
  unmuteAria: string;
  checkpoint: string;

  // Modals common
  closeAria: string;
  done: string;
  on: string;
  off: string;

  // Level Select
  locked: string;
  cleared: string;
  ready: string;
  boss: string;

  // Settings
  language: string;
  difficulty: string;
  difficulties: {
    RECRUIT: string;
    VETERAN: string;
    COMMANDO: string;
  };
  musicVolume: string;
  sfxVolume: string;
  audioMuted: string;
  screenShake: string;
  crtScanlines: string;
  touchPad: string;
  touchModes: {
    AUTO: string;
    ON: string;
    OFF: string;
  };
  resetProgress: string;

  // How to play
  p1ControlsTitle: string;
  p2ControlsTitle: string;
  moveLR: string;
  aimUp: string;
  crouchDrop: string;
  jump: string;
  shoot: string;
  throwGrenade: string;
  pauseMute: string;
  p1MoveVal: string;
  p1AimVal: string;
  p1CrouchVal: string;
  p1JumpVal: string;
  p1ShootVal: string;
  p1GrenadeVal: string;
  p1PauseVal: string;
  p2JumpVal: string;
  p2ShootVal: string;
  p2GrenadeVal: string;
  arsenalTitle: string;
  grenadeName: string;
  grenadeDesc: string;

  // Weapons
  weapons: Record<
    'PISTOL' | 'MACHINE_GUN' | 'SHOTGUN' | 'LASER' | 'ROCKET',
    { name: string; shortName: string; description: string }
  >;

  // Credits
  creditsDesc: string;
  creditDesignLabel: string;
  creditDesignVal: string;
  creditArtLabel: string;
  creditArtVal: string;
  creditAudioLabel: string;
  creditAudioVal: string;
  creditScopeLabel: string;
  creditScopeVal: string;

  // Pause
  paused: string;
  resume: string;
  restartLevel: string;
  quitToMenu: string;

  // End states
  missionComplete: string;
  stageCleared: (code: string) => string;
  gameOver: string;
  victoryDesc: string;
  clearDesc: (levelName: string) => string;
  gameOverDesc: (levelName: string) => string;
  score: string;
  time: string;
  clearBonus: (bonus: number) => string;
  nextLevel: string;
  playAgain: string;
  mainMenu: string;

  // Mobile buttons
  mobileJump: string;
  mobileAimUp: string;
  mobileLeft: string;
  mobileDown: string;
  mobileRight: string;
  mobileGrenade: string;
  mobileShoot: string;

  // Levels
  levels: Record<
    number,
    { code: string; name: string; subtitle: string; bossTitle: string }
  >;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  uz: {
    highScore: 'ENG YUQORI NATIJA',
    stagesCleared: 'BOSQICHLAR',
    totalKills: 'JAMI YOʻQ QILISH',
    tagline: '5 jangovar hudud · 6 qurol · Koʻp bosqichli bosslar · 2 oʻyinchi',
    onePlayer: '1 OʻYINCHI',
    twoPlayers: '2P HAMKORLIK',
    playGame: 'OʻYINNI BOSHLASH',
    levelSelect: 'BOSQICHLAR',
    settings: 'SOZLAMALAR',
    howToPlay: 'QOʻLLANMA',
    credits: 'MUALLIFLAR',
    controlsHintP1: '1-oʻyinchi: WASD Harakat · Space Sakrash · J Otish · K Granata',
    controlsHintP2: '2-oʻyinchi: Strelkalar · Enter/Num0 Sakrash · Num1/Z Otish · Num2/X Granata',

    lives: 'JON',
    respawn: 'TIKLANISH',
    down: 'YIQILDI',
    inf: 'CHEK',
    grn: 'GRN',
    kills: 'OʻLD',
    best: 'ENG',
    warning: 'DIQQAT',
    phase: 'BOSQICH',
    pauseAria: 'Oʻyinni toʻxtatish',
    muteAria: 'Ovozni oʻchirish',
    unmuteAria: 'Ovozni yoqish',
    checkpoint: 'NAZORAT NUQTASI',

    closeAria: 'Yopish',
    done: 'TAYYOR',
    on: 'YON',
    off: 'OʻCH',

    locked: 'QULFLANGAN',
    cleared: 'OʻTILDI',
    ready: 'TAYYOR',
    boss: 'BOSS',

    language: 'Til',
    difficulty: 'Qiyinlik darajasi',
    difficulties: {
      RECRUIT: 'Yangi askar',
      VETERAN: 'Tajribali',
      COMMANDO: 'Kommandos',
    },
    musicVolume: 'Musiqa ovozi',
    sfxVolume: 'Effektlar ovozi',
    audioMuted: 'OVOZNI OʻCHIRISH',
    screenShake: 'EKRAN TITRASHI',
    crtScanlines: 'RETRO CHIZIQLAR',
    touchPad: 'SENSOR TUGMALAR',
    touchModes: {
      AUTO: 'AVTO',
      ON: 'YON',
      OFF: 'OʻCH',
    },
    resetProgress: 'NATIJALARNI TOZALASH',

    p1ControlsTitle: '1-OʻYINCHI BOSHQARUVI',
    p2ControlsTitle: '2-OʻYINCHI (HAMKORLIK)',
    moveLR: 'Chapga / Oʻngga yurish',
    aimUp: 'Yuqoriga / Diagonal nishon',
    crouchDrop: 'Oʻtirish / Pastga tushish',
    jump: 'Sakrash',
    shoot: 'Otish',
    throwGrenade: 'Granata otish',
    pauseMute: 'Pauza / Ovoz',
    p1MoveVal: 'A / D (yoki strelkalar)',
    p1AimVal: 'W (yoki Yuqoriga)',
    p1CrouchVal: 'S (+ Space)',
    p1JumpVal: 'Space',
    p1ShootVal: 'J (yoki F)',
    p1GrenadeVal: 'K (yoki G)',
    p1PauseVal: 'ESC / M',
    p2JumpVal: 'Numpad 0 / Enter',
    p2ShootVal: 'Numpad 1 / Z',
    p2GrenadeVal: 'Numpad 2 / X',
    arsenalTitle: 'QUROLLAR VA KUCHAYTIRGICHLAR',
    grenadeName: 'Granatalar',
    grenadeDesc: 'Bosslar va bochkalarga qarshi samarali portlovchi vosita.',

    weapons: {
      PISTOL: {
        name: 'Xizmat toʻpponchasi',
        shortName: 'PISTOL',
        description: 'Cheksiz oʻqli ishonchli asosiy qurol.',
      },
      MACHINE_GUN: {
        name: 'Ogʻir pulemyot',
        shortName: 'MG-42',
        description: 'Juda tez otadigan oʻqlar oqimi.',
      },
      SHOTGUN: {
        name: 'Jangovar miltiq',
        shortName: 'DROBOVIK',
        description: 'Yaqin masofada 5 ta oʻqli keng zarba.',
      },
      LASER: {
        name: 'Impuls lazeri',
        shortName: 'LAZER',
        description: 'Dushmanlarni teshib oʻtuvchi energiya nurlari.',
      },
      ROCKET: {
        name: 'Raketomet',
        shortName: 'RAKETA',
        description: 'Zirhni yoruvchi kuchli portlovchi raketalar.',
      },
    },

    creditsDesc:
      'Original piksel grafikasi, Web Audio musiqasi, koʻp bosqichli bosslar va mahalliy 2 oʻyinchi rejimiga ega 2D jangovar arkada oʻyini.',
    creditDesignLabel: 'Dizayn va dvijok',
    creditDesignVal: 'Original Arkada Dvijogi',
    creditArtLabel: 'Piksel art va hududlar',
    creditArtVal: 'Protsedural Canvas Renderer',
    creditAudioLabel: 'Musiqa va tovushlar',
    creditAudioVal: 'Web Audio Sintezator',
    creditScopeLabel: 'Kampaniya hajmi',
    creditScopeVal: '5 bosqich · 5 boss',

    paused: 'PAUZA',
    resume: 'DAVOM ETISH',
    restartLevel: 'QAYTA BOSHLASH',
    quitToMenu: 'BOSH MENYUGA',

    missionComplete: 'MISSYA YAKUNLANDI',
    stageCleared: (code) => `${code} OʻTILDI`,
    gameOver: 'OʻYIN TUGADI',
    victoryDesc: 'Overlord Core yoʻq qilindi. Barcha besh hudud ozod etildi.',
    clearDesc: (levelName) => `${levelName} bossi magʻlub etildi. Keyingi hududga oʻting.`,
    gameOverDesc: (levelName) => `Jamoangiz ${levelName} hududida magʻlub boʻldi. Qayta urinib koʻring.`,
    score: 'BALL',
    time: 'VAQT',
    clearBonus: (bonus) => `BOSQICH BONUSI: +${bonus} BALL`,
    nextLevel: 'KEYINGI BOSQICH',
    playAgain: 'YANA OʻYNASH',
    mainMenu: 'BOSH MENYU',

    mobileJump: 'SKR',
    mobileAimUp: 'Yuqoriga nishon',
    mobileLeft: 'Chapga',
    mobileDown: 'Oʻtirish',
    mobileRight: 'Oʻngga',
    mobileGrenade: 'Granata otish',
    mobileShoot: 'Otish',

    levels: {
      1: {
        code: '1-BOSQICH',
        name: 'Changalzor Bazasi',
        subtitle: 'Tropik bazaga kiring va zirhli vertolyotni yoʻq qiling.',
        bossTitle: 'Zirhli hujum vertolyoti',
      },
      2: {
        code: '2-BOSQICH',
        name: 'Sahro Posti',
        subtitle: 'Qum boʻronidan oʻtib, ogʻir tank chizigʻini yorib oʻting.',
        bossTitle: 'Ogʻir artilleriya tanki',
      },
      3: {
        code: '3-BOSQICH',
        name: 'Sanoat Zavodi',
        subtitle: 'Harakatlanuvchi liftlardan oʻtib, jangovar mexni parchalang.',
        bossTitle: 'Avtonom qamal mexi',
      },
      4: {
        code: '4-BOSQICH',
        name: 'Begona Sayyora',
        subtitle: 'Past tortishishli muhitda omon qoling va uya onasini yenging.',
        bossTitle: 'Biomexanik uya onasi',
      },
      5: {
        code: '5-BOSQICH',
        name: 'Soʻnggi Baza',
        subtitle: 'Qoʻmondonlik qalʼasiga bostirib kiring va Overlord Coreʼni yoʻq qiling.',
        bossTitle: 'Oliy qalʼa drednouti',
      },
    },
  },

  ru: {
    highScore: 'РЕКОРД',
    stagesCleared: 'УРОВНИ',
    totalKills: 'ВСЕГО УБИТО',
    tagline: '5 боевых зон · 6 видов оружия · Боссы с фазами · Кооператив на 2',
    onePlayer: '1 ИГРОК',
    twoPlayers: '2P КООП',
    playGame: 'НАЧАТЬ ИГРУ',
    levelSelect: 'УРОВНИ',
    settings: 'НАСТРОЙКИ',
    howToPlay: 'УПРАВЛЕНИЕ',
    credits: 'АВТОРЫ',
    controlsHintP1: 'Игрок 1: WASD Движение · Space Прыжок · J Огонь · K Граната',
    controlsHintP2: 'Игрок 2: Стрелки · Enter/Num0 Прыжок · Num1/Z Огонь · Num2/X Граната',

    lives: 'ЖИЗНЬ',
    respawn: 'ВОЗРОЖД.',
    down: 'ПАЛ',
    inf: 'БЕСК',
    grn: 'ГРН',
    kills: 'ФРАГ',
    best: 'РЕК',
    warning: 'ТРЕВОГА',
    phase: 'ФАЗА',
    pauseAria: 'Пауза',
    muteAria: 'Выключить звук',
    unmuteAria: 'Включить звук',
    checkpoint: 'КОНТР. ТОЧКА',

    closeAria: 'Закрыть',
    done: 'ГОТОВО',
    on: 'ВКЛ',
    off: 'ВЫКЛ',

    locked: 'ЗАКРЫТО',
    cleared: 'ПРОЙДЕНО',
    ready: 'ГОТОВО',
    boss: 'БОСС',

    language: 'Язык',
    difficulty: 'Сложность',
    difficulties: {
      RECRUIT: 'Новобранец',
      VETERAN: 'Ветеран',
      COMMANDO: 'Коммандос',
    },
    musicVolume: 'Громкость музыки',
    sfxVolume: 'Громкость эффектов',
    audioMuted: 'БЕЗ ЗВУКА',
    screenShake: 'ТРЯСКА ЭКРАНА',
    crtScanlines: 'ЭФФЕКТ ЭЛТ',
    touchPad: 'СЕНСОРНЫЕ КНОПКИ',
    touchModes: {
      AUTO: 'АВТО',
      ON: 'ВКЛ',
      OFF: 'ВЫКЛ',
    },
    resetProgress: 'СБРОСИТЬ ПРОГРЕСС',

    p1ControlsTitle: 'УПРАВЛЕНИЕ ИГРОКА 1',
    p2ControlsTitle: 'ИГРОК 2 (КООПЕРАТИВ)',
    moveLR: 'Движение влево / вправо',
    aimUp: 'Прицел вверх / диагональ',
    crouchDrop: 'Присесть / слезть вниз',
    jump: 'Прыжок',
    shoot: 'Стрельба',
    throwGrenade: 'Бросить гранату',
    pauseMute: 'Пауза / Звук',
    p1MoveVal: 'A / D (или стрелки)',
    p1AimVal: 'W (или Вверх)',
    p1CrouchVal: 'S (+ Space)',
    p1JumpVal: 'Space',
    p1ShootVal: 'J (или F)',
    p1GrenadeVal: 'K (или G)',
    p1PauseVal: 'ESC / M',
    p2JumpVal: 'Numpad 0 / Enter',
    p2ShootVal: 'Numpad 1 / Z',
    p2GrenadeVal: 'Numpad 2 / X',
    arsenalTitle: 'АРСЕНАЛ И УСИЛЕНИЯ',
    grenadeName: 'Осколочные гранаты',
    grenadeDesc: 'Отскакивающая взрывчатка против боссов и бочек.',

    weapons: {
      PISTOL: {
        name: 'Табельный пистолет',
        shortName: 'ПИСТОЛЕТ',
        description: 'Надежное оружие с бесконечным боезапасом.',
      },
      MACHINE_GUN: {
        name: 'Тяжелый пулемет',
        shortName: 'MG-42',
        description: 'Скорострельный поток свинца.',
      },
      SHOTGUN: {
        name: 'Боевой дробовик',
        shortName: 'ДРОБОВИК',
        description: 'Широкий залп из 5 дробин вблизи.',
      },
      LASER: {
        name: 'Импульсный лазер',
        shortName: 'ЛАЗЕР',
        description: 'Энергетические лучи, пробивающие цели.',
      },
      ROCKET: {
        name: 'Ракетница',
        shortName: 'РАКЕТА',
        description: 'Бронебойные разрывные ракеты.',
      },
    },

    creditsDesc:
      'Оригинальный 2D аркадный боевик с пиксельной графикой, музыкой Web Audio, многофазными боссами и локальным кооперативом на двоих.',
    creditDesignLabel: 'Дизайн и движок',
    creditDesignVal: 'Оригинальный движок',
    creditArtLabel: 'Пиксель-арт и локации',
    creditArtVal: 'Процедурный Canvas',
    creditAudioLabel: 'Музыка и звуки',
    creditAudioVal: 'Web Audio синтезатор',
    creditScopeLabel: 'Кампания',
    creditScopeVal: '5 уровней · 5 боссов',

    paused: 'ПАУЗА',
    resume: 'ПРОДОЛЖИТЬ',
    restartLevel: 'ЗАНОВО',
    quitToMenu: 'В ГЛАВНОЕ МЕНЮ',

    missionComplete: 'МИССИЯ ВЫПОЛНЕНА',
    stageCleared: (code) => `${code} ПРОЙДЕН`,
    gameOver: 'ИГРА ОКОНЧЕНА',
    victoryDesc: 'Overlord Core уничтожен. Все пять секторов зачищены.',
    clearDesc: (levelName) => `Босс в секторе «${levelName}» уничтожен. Двигайтесь дальше.`,
    gameOverDesc: (levelName) => `Отряд пал в секторе «${levelName}». Соберитесь и атакуйте снова.`,
    score: 'СЧЁТ',
    time: 'ВРЕМЯ',
    clearBonus: (bonus) => `БОНУС ЗА СЕКТОР: +${bonus} ОЧКОВ`,
    nextLevel: 'СЛЕДУЮЩИЙ УРОВЕНЬ',
    playAgain: 'ИГРАТЬ СНОВА',
    mainMenu: 'ГЛАВНОЕ МЕНЮ',

    mobileJump: 'ПРЖ',
    mobileAimUp: 'Прицел вверх',
    mobileLeft: 'Влево',
    mobileDown: 'Присесть',
    mobileRight: 'Вправо',
    mobileGrenade: 'Бросить гранату',
    mobileShoot: 'Огонь',

    levels: {
      1: {
        code: 'УРОВЕНЬ 01',
        name: 'База в джунглях',
        subtitle: 'Проникните в лесной аванпост и сбейте боевой вертолет.',
        bossTitle: 'Бронированный ударный вертолет',
      },
      2: {
        code: 'УРОВЕНЬ 02',
        name: 'Пустынный пост',
        subtitle: 'Пройдите сквозь песчаную бурю и прорвите танковую линию.',
        bossTitle: 'Тяжелый осадный танк',
      },
      3: {
        code: 'УРОВЕНЬ 03',
        name: 'Промзона',
        subtitle: 'Преодолейте подвижные платформы и уничтожьте боевого меха.',
        bossTitle: 'Автономный осадный мех',
      },
      4: {
        code: 'УРОВЕНЬ 04',
        name: 'Чужая планета',
        subtitle: 'Выживите при низкой гравитации и сразите матку улья.',
        bossTitle: 'Биомеханическая матка улья',
      },
      5: {
        code: 'УРОВЕНЬ 05',
        name: 'Финальная база',
        subtitle: 'Штурмуйте цитадель и уничтожьте Overlord Core.',
        bossTitle: 'Главный дредноут цитадели',
      },
    },
  },

  en: {
    highScore: 'HIGH SCORE',
    stagesCleared: 'STAGES CLEARED',
    totalKills: 'TOTAL KILLS',
    tagline: '5 Combat Zones · 6 Weapons · Multi-Phase Bosses · Local Co-op',
    onePlayer: '1 PLAYER',
    twoPlayers: '2P CO-OP',
    playGame: 'PLAY GAME',
    levelSelect: 'LEVEL SELECT',
    settings: 'SETTINGS',
    howToPlay: 'HOW TO PLAY',
    credits: 'CREDITS',
    controlsHintP1: 'P1: WASD Move/Aim · Space Jump · J Shoot · K Grenade',
    controlsHintP2: 'P2: Arrows Move/Aim · Enter/Num0 Jump · Num1/Z Shoot · Num2/X Grenade',

    lives: 'LIVES',
    respawn: 'RESPAWN',
    down: 'DOWN',
    inf: 'INF',
    grn: 'GRN',
    kills: 'KILLS',
    best: 'BEST',
    warning: 'WARNING',
    phase: 'PHASE',
    pauseAria: 'Pause game',
    muteAria: 'Mute audio',
    unmuteAria: 'Unmute audio',
    checkpoint: 'CHECKPOINT',

    closeAria: 'Close modal',
    done: 'DONE',
    on: 'ON',
    off: 'OFF',

    locked: 'LOCKED',
    cleared: 'CLEARED',
    ready: 'READY',
    boss: 'BOSS',

    language: 'Language',
    difficulty: 'Difficulty',
    difficulties: {
      RECRUIT: 'Recruit',
      VETERAN: 'Veteran',
      COMMANDO: 'Commando',
    },
    musicVolume: 'Music Volume',
    sfxVolume: 'SFX Volume',
    audioMuted: 'AUDIO MUTED',
    screenShake: 'SCREEN SHAKE',
    crtScanlines: 'CRT SCANLINES',
    touchPad: 'TOUCH PAD',
    touchModes: {
      AUTO: 'AUTO',
      ON: 'ON',
      OFF: 'OFF',
    },
    resetProgress: 'RESET SAVED PROGRESS',

    p1ControlsTitle: 'PLAYER 1 CONTROLS',
    p2ControlsTitle: 'PLAYER 2 (CO-OP)',
    moveLR: 'Move Left / Right',
    aimUp: 'Aim Up / Diagonal',
    crouchDrop: 'Crouch / Drop Down',
    jump: 'Jump',
    shoot: 'Shoot',
    throwGrenade: 'Throw Grenade',
    pauseMute: 'Pause / Mute',
    p1MoveVal: 'A / D (or Arrows)',
    p1AimVal: 'W (or Up)',
    p1CrouchVal: 'S (+ Space)',
    p1JumpVal: 'Space',
    p1ShootVal: 'J (or F)',
    p1GrenadeVal: 'K (or G)',
    p1PauseVal: 'ESC / M',
    p2JumpVal: 'Numpad 0 / Enter',
    p2ShootVal: 'Numpad 1 / Z',
    p2GrenadeVal: 'Numpad 2 / X',
    arsenalTitle: 'ARSENAL & POWER-UPS',
    grenadeName: 'Frag Grenades',
    grenadeDesc: 'Bouncing area-damage explosives effective on bosses and barrels.',

    weapons: {
      PISTOL: {
        name: 'Service Pistol',
        shortName: 'PISTOL',
        description: 'Reliable sidearm with unlimited rounds.',
      },
      MACHINE_GUN: {
        name: 'Heavy Machine Gun',
        shortName: 'MG-42',
        description: 'High-velocity rapid fire stream.',
      },
      SHOTGUN: {
        name: 'Combat Shotgun',
        shortName: 'SHOTGUN',
        description: 'Wide 5-pellet close-range spread.',
      },
      LASER: {
        name: 'Pulse Laser',
        shortName: 'LASER',
        description: 'High-energy piercing beam bolts.',
      },
      ROCKET: {
        name: 'Rocket Launcher',
        shortName: 'ROCKET',
        description: 'Armor-piercing explosive warheads.',
      },
    },

    creditsDesc:
      'An original 2D side-scrolling arcade run-and-gun action game featuring custom procedural pixel art, synthesized Web Audio soundtracks, multi-phase bosses, and local 2-player cooperative play.',
    creditDesignLabel: 'Game Design & Engine',
    creditDesignVal: 'Original Arcade Engine',
    creditArtLabel: 'Pixel Art & Biomes',
    creditArtVal: 'Procedural Canvas Renderer',
    creditAudioLabel: 'Music & Sound Effects',
    creditAudioVal: 'Web Audio Synth',
    creditScopeLabel: 'Campaign Scope',
    creditScopeVal: '5 Stages · 5 Bosses',

    paused: 'PAUSED',
    resume: 'RESUME',
    restartLevel: 'RESTART LEVEL',
    quitToMenu: 'QUIT TO MENU',

    missionComplete: 'MISSION COMPLETE',
    stageCleared: (code) => `${code} CLEARED`,
    gameOver: 'GAME OVER',
    victoryDesc: 'The Overlord Core has been destroyed. All five sectors secured.',
    clearDesc: (levelName) => `Boss neutralized in ${levelName}. Proceed to the next sector.`,
    gameOverDesc: (levelName) => `Your squad fell in ${levelName}. Regroup and strike again.`,
    score: 'SCORE',
    time: 'TIME',
    clearBonus: (bonus) => `SECTOR CLEAR BONUS: +${bonus} PTS`,
    nextLevel: 'NEXT LEVEL',
    playAgain: 'PLAY AGAIN',
    mainMenu: 'MAIN MENU',

    mobileJump: 'JMP',
    mobileAimUp: 'Aim up',
    mobileLeft: 'Move left',
    mobileDown: 'Crouch',
    mobileRight: 'Move right',
    mobileGrenade: 'Throw grenade',
    mobileShoot: 'Shoot',

    levels: {
      1: {
        code: 'STAGE 01',
        name: 'Jungle Base',
        subtitle: 'Infiltrate the rebel canopy outpost and eliminate the gunship.',
        bossTitle: 'Armored Assault Gunship',
      },
      2: {
        code: 'STAGE 02',
        name: 'Desert Outpost',
        subtitle: 'Push through the sandstorm and breach the armored tank line.',
        bossTitle: 'Heavy Siege Artillery Tank',
      },
      3: {
        code: 'STAGE 03',
        name: 'Industrial Factory',
        subtitle: 'Navigate moving foundry lifts and dismantle the combat mech.',
        bossTitle: 'Autonomous Siege Automaton',
      },
      4: {
        code: 'STAGE 04',
        name: 'Alien Planet',
        subtitle: 'Survive low-gravity xeno terrain and destroy the hive mother.',
        bossTitle: 'Biomechanical Hive Mother',
      },
      5: {
        code: 'STAGE 05',
        name: 'Final Enemy Base',
        subtitle: 'Storm the command citadel and terminate the Overlord Core.',
        bossTitle: 'Supreme Citadel Dreadnought',
      },
    },
  },
};

export function getTranslations(lang: Language): Translations {
  return TRANSLATIONS[lang] || TRANSLATIONS.en;
}
