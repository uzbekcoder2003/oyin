import type { Difficulty, GameSettings, WeaponConfig, WeaponId } from './types';

export const VIRTUAL_WIDTH = 480;
export const VIRTUAL_HEIGHT = 270;

export const GRAVITY = 590;
export const PLAYER_SPEED = 118;
export const PLAYER_JUMP_SPEED = 248;
export const PLAYER_WIDTH = 14;
export const PLAYER_HEIGHT = 26;
export const PLAYER_CROUCH_HEIGHT = 16;
export const COYOTE_TIME = 0.1;
export const JUMP_BUFFER_TIME = 0.1;
export const INVULN_DURATION = 1.6;
export const RESPAWN_DELAY = 1.1;

export const GRENADE_SPEED_X = 165;
export const GRENADE_SPEED_Y = -175;
export const GRENADE_FUSE = 1.25;
export const GRENADE_RADIUS = 56;
export const GRENADE_DAMAGE = 90;

export const WEAPONS: Record<WeaponId, WeaponConfig> = {
  PISTOL: {
    id: 'PISTOL',
    name: 'Service Pistol',
    shortName: 'PISTOL',
    damage: 14,
    fireRate: 0.22,
    speed: 310,
    pellets: 1,
    spread: 0.02,
    ammoPerPickup: -1,
    color: '#fef08a',
    glow: '#f59e0b',
    description: 'Reliable sidearm with unlimited rounds.',
  },
  MACHINE_GUN: {
    id: 'MACHINE_GUN',
    name: 'Heavy Machine Gun',
    shortName: 'MG-42',
    damage: 11,
    fireRate: 0.075,
    speed: 345,
    pellets: 1,
    spread: 0.08,
    ammoPerPickup: 95,
    color: '#fde047',
    glow: '#f97316',
    description: 'High-velocity rapid fire stream.',
  },
  SHOTGUN: {
    id: 'SHOTGUN',
    name: 'Combat Shotgun',
    shortName: 'SHOTGUN',
    damage: 13,
    fireRate: 0.44,
    speed: 280,
    pellets: 5,
    spread: 0.28,
    ammoPerPickup: 26,
    color: '#fdba74',
    glow: '#ea580c',
    description: 'Wide 5-pellet close-range spread.',
  },
  LASER: {
    id: 'LASER',
    name: 'Pulse Laser',
    shortName: 'LASER',
    damage: 26,
    fireRate: 0.16,
    speed: 410,
    pellets: 1,
    spread: 0,
    ammoPerPickup: 40,
    color: '#67e8f9',
    glow: '#06b6d4',
    piercing: true,
    description: 'High-energy piercing beam bolts.',
  },
  ROCKET: {
    id: 'ROCKET',
    name: 'Rocket Launcher',
    shortName: 'ROCKET',
    damage: 65,
    fireRate: 0.56,
    speed: 235,
    pellets: 1,
    spread: 0,
    ammoPerPickup: 14,
    color: '#fca5a5',
    glow: '#ef4444',
    explosiveRadius: 46,
    description: 'Armor-piercing explosive warheads.',
  },
};

export const WEAPON_ORDER: WeaponId[] = [
  'PISTOL',
  'MACHINE_GUN',
  'SHOTGUN',
  'LASER',
  'ROCKET',
];

export const DIFFICULTY_MODS: Record<
  Difficulty,
  { enemyHp: number; enemyDmg: number; enemyFireRate: number; lives: number; maxHp: number; label: string }
> = {
  RECRUIT: {
    enemyHp: 0.8,
    enemyDmg: 0.75,
    enemyFireRate: 1.25,
    lives: 5,
    maxHp: 120,
    label: 'Recruit',
  },
  VETERAN: {
    enemyHp: 1.0,
    enemyDmg: 1.0,
    enemyFireRate: 1.0,
    lives: 3,
    maxHp: 100,
    label: 'Veteran',
  },
  COMMANDO: {
    enemyHp: 1.35,
    enemyDmg: 1.25,
    enemyFireRate: 0.78,
    lives: 2,
    maxHp: 90,
    label: 'Commando',
  },
};

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'en',
  musicVolume: 0.35,
  sfxVolume: 0.65,
  muted: false,
  difficulty: 'VETERAN',
  screenShake: true,
  scanlines: true,
  touchControls: 'AUTO',
};
