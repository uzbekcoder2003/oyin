export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

export type Difficulty = 'RECRUIT' | 'VETERAN' | 'COMMANDO';

export type WeaponId = 'PISTOL' | 'MACHINE_GUN' | 'SHOTGUN' | 'LASER' | 'ROCKET';

export type BiomeId = 'JUNGLE' | 'DESERT' | 'FACTORY' | 'ALIEN' | 'BASE';

export type EnemyType =
  | 'SOLDIER'
  | 'RUNNER'
  | 'HEAVY'
  | 'DRONE'
  | 'TURRET'
  | 'ALIEN';

export type BossType =
  | 'IRON_VIPER'
  | 'SANDSTORM_MK4'
  | 'FOUNDRY_WARDEN'
  | 'XENO_LEVIATHAN'
  | 'OVERLORD_CORE';

export type PickupType =
  | 'HEALTH'
  | 'GRENADE'
  | 'MACHINE_GUN'
  | 'SHOTGUN'
  | 'LASER'
  | 'ROCKET'
  | 'EXTRA_LIFE';

export interface WeaponConfig {
  id: WeaponId;
  name: string;
  shortName: string;
  damage: number;
  fireRate: number; // seconds between shots
  speed: number;
  pellets: number;
  spread: number; // radians
  ammoPerPickup: number;
  color: string;
  glow: string;
  piercing?: boolean;
  explosiveRadius?: number;
  description: string;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Platform extends Rect {
  oneWay?: boolean;
  style?: 'GROUND' | 'BRIDGE' | 'STEEL' | 'STONE' | 'ALIEN' | 'GRATE';
}

export interface MovingPlatform extends Rect {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speed: number;
  phase: number;
  vx: number;
  vy: number;
}

export interface Barrel {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  exploded: boolean;
  flash: number;
}

export interface Checkpoint {
  id: number;
  x: number;
  y: number;
  activated: boolean;
  animTimer: number;
}

export interface LevelProp {
  x: number;
  y: number;
  kind: 'BUNKER' | 'WATCHTOWER' | 'TREE' | 'SANDBAG' | 'APC' | 'JEEP' | 'PIPE' | 'CRANE' | 'PILLAR' | 'CRYSTAL' | 'RADAR' | 'GATE' | 'CRATE';
  w?: number;
  h?: number;
}

export interface EnemySpawn {
  type: EnemyType;
  x: number;
  y: number;
  patrolMin?: number;
  patrolMax?: number;
  facing?: 1 | -1;
}

export interface PickupSpawn {
  type: PickupType;
  x: number;
  y: number;
}

export interface LevelDef {
  id: number;
  code: string;
  name: string;
  biome: BiomeId;
  subtitle: string;
  length: number;
  groundY: number;
  gravityScale: number;
  bossArenaX: number;
  bossType: BossType;
  bossName: string;
  bossTitle: string;
  bossMaxHp: number;
  platforms: Platform[];
  movingPlatforms: Array<{
    x: number;
    y: number;
    w: number;
    h: number;
    endX: number;
    endY: number;
    speed: number;
    phase?: number;
  }>;
  barrels: Array<{ x: number; y: number }>;
  checkpoints: Array<{ x: number; y: number }>;
  props: LevelProp[];
  enemies: EnemySpawn[];
  pickups: PickupSpawn[];
  hazards: Array<{ x: number; y: number; w: number; h: number; kind: 'SPIKES' | 'LAVA' | 'ACID' | 'PISTON' }>;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpPressed: boolean;
  shoot: boolean;
  grenadePressed: boolean;
}

export interface Player {
  id: 1 | 2;
  active: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  aimX: number;
  aimY: number;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  crouching: boolean;
  dropThroughTimer: number;
  hp: number;
  maxHp: number;
  lives: number;
  invulnTimer: number;
  respawnTimer: number;
  dead: boolean;
  weapon: WeaponId;
  ammo: Record<WeaponId, number>;
  grenades: number;
  maxGrenades: number;
  fireCooldown: number;
  grenadeCooldown: number;
  muzzleFlash: number;
  runFrame: number;
  hurtFlash: number;
  score: number;
  kills: number;
  standingPlatformId: number | null;
}

export interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  fromPlayer: boolean;
  ownerId?: 1 | 2;
  weapon?: WeaponId;
  color: string;
  glow: string;
  life: number;
  piercing?: boolean;
  explosiveRadius?: number;
  hitIds?: Set<number>;
  kind?: 'BULLET' | 'LASER' | 'ROCKET' | 'PLASMA' | 'ACID' | 'MORTAR' | 'BEAM';
  gravity?: number;
}

export interface Grenade {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ownerId: 1 | 2;
  timer: number;
  bounces: number;
  rotation: number;
}

export interface Enemy {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  patrolMin: number;
  patrolMax: number;
  baseY: number;
  fireTimer: number;
  animTimer: number;
  flash: number;
  active: boolean;
  dead: boolean;
  scoreValue: number;
  jumpTimer: number;
}

export interface BossTurret {
  id: string;
  offsetX: number;
  offsetY: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  fireTimer: number;
  flash: number;
  destroyed: boolean;
}

export interface Boss {
  type: BossType;
  name: string;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  state: string;
  stateTimer: number;
  attackTimer: number;
  patternIndex: number;
  flash: number;
  facing: 1 | -1;
  active: boolean;
  defeated: boolean;
  deathTimer: number;
  turrets: BossTurret[];
  beamActive: boolean;
  beamAngle: number;
  baseY: number;
  introTimer: number;
}

export interface Pickup {
  id: number;
  type: PickupType;
  x: number;
  y: number;
  vy: number;
  onGround: boolean;
  life: number;
  bobPhase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'SPARK' | 'SMOKE' | 'DEBRIS' | 'SHELL' | 'RING' | 'BLOOD' | 'PLASMA' | 'TEXT';
  text?: string;
}

export interface HudSnapshot {
  screen: GameScreen;
  levelIndex: number;
  levelCode: string;
  levelName: string;
  biome: BiomeId;
  coop: boolean;
  score: number;
  highScore: number;
  kills: number;
  elapsedTime: number;
  difficulty: Difficulty;
  checkpointReached: number;
  totalCheckpoints: number;
  p1: PlayerHudSnapshot;
  p2: PlayerHudSnapshot | null;
  boss: {
    active: boolean;
    name: string;
    title: string;
    hp: number;
    maxHp: number;
    phase: 1 | 2 | 3;
    warning: boolean;
    defeated: boolean;
  } | null;
  levelClearBonus: number;
  levelClearTime: number;
  muted: boolean;
  progress: number; // 0..1 across level
}

export interface PlayerHudSnapshot {
  id: 1 | 2;
  hp: number;
  maxHp: number;
  lives: number;
  weapon: WeaponId;
  weaponName: string;
  ammo: number; // -1 for infinite
  grenades: number;
  score: number;
  kills: number;
  dead: boolean;
  respawning: boolean;
}

export interface GameSettings {
  language: 'uz' | 'ru' | 'en';
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  difficulty: Difficulty;
  screenShake: boolean;
  scanlines: boolean;
  touchControls: 'AUTO' | 'ON' | 'OFF';
}

export interface SavedProgress {
  highScore: number;
  unlockedLevel: number; // 1..5
  completedLevels: number[];
  bestScores: Record<number, number>;
  bestKills: Record<number, number>;
  totalKills: number;
}
