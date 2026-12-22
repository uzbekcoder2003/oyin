import { sound } from './audio';
import {
  COYOTE_TIME,
  DIFFICULTY_MODS,
  GRAVITY,
  GRENADE_DAMAGE,
  GRENADE_FUSE,
  GRENADE_RADIUS,
  GRENADE_SPEED_X,
  GRENADE_SPEED_Y,
  INVULN_DURATION,
  JUMP_BUFFER_TIME,
  PLAYER_CROUCH_HEIGHT,
  PLAYER_HEIGHT,
  PLAYER_JUMP_SPEED,
  PLAYER_SPEED,
  PLAYER_WIDTH,
  RESPAWN_DELAY,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  WEAPONS,
} from './constants';
import { getTranslations } from './i18n';
import { LEVELS } from './levels';
import {
  drawBackground,
  drawBarrel,
  drawBoss,
  drawCheckpoint,
  drawEnemy,
  drawGrenade,
  drawHazard,
  drawMovingPlatform,
  drawPickup,
  drawPlatform,
  drawPlayer,
  drawProp,
} from './sprites';
import { loadProgress, recordLevelResult } from './storage';
import type {
  Barrel,
  Boss,
  Checkpoint,
  Enemy,
  GameScreen,
  GameSettings,
  Grenade,
  HudSnapshot,
  InputState,
  LevelDef,
  MovingPlatform,
  Particle,
  Pickup,
  PickupType,
  Player,
  Projectile,
  WeaponId,
} from './types';

function emptyInput(): InputState {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    jumpPressed: false,
    shoot: false,
    grenadePressed: false,
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (hud: HudSnapshot) => void;
  private settings: GameSettings;

  private rafId: number | null = null;
  private lastTs = 0;
  private time = 0;
  private hudTimer = 0;
  private hitstop = 0;

  private screen: GameScreen = 'TITLE_MENU';
  private levelIndex = 0;
  private level: LevelDef = LEVELS[0];
  private coop = false;

  private camX = 0;
  private shakeMag = 0;
  private bossLocked = false;
  private bossWarningTimer = 0;
  private elapsedTime = 0;
  private levelClearBonus = 0;
  private levelClearTime = 0;
  private campaignScore = 0;
  private highScore = 0;

  private players: Player[] = [];
  private enemies: Enemy[] = [];
  private boss: Boss | null = null;
  private projectiles: Projectile[] = [];
  private grenades: Grenade[] = [];
  private barrels: Barrel[] = [];
  private checkpoints: Checkpoint[] = [];
  private movingPlatforms: MovingPlatform[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];

  private nextEnemyId = 1;
  private nextPickupId = 1;
  private lastCheckpointX = 48;
  private lastCheckpointY = 180;
  private checkpointCountReached = 0;

  private keysDown = new Set<string>();
  private p1PrevJump = false;
  private p1PrevGrenade = false;
  private p2PrevJump = false;
  private p2PrevGrenade = false;

  private touchInput: Partial<InputState> = {};

  private keyDownHandler: (e: KeyboardEvent) => void;
  private keyUpHandler: (e: KeyboardEvent) => void;
  private blurHandler: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    settings: GameSettings,
    onHudUpdate: (hud: HudSnapshot) => void
  ) {
    this.canvas = canvas;
    this.canvas.width = VIRTUAL_WIDTH;
    this.canvas.height = VIRTUAL_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D context');
    }
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.settings = settings;
    this.onHudUpdate = onHudUpdate;
    this.highScore = loadProgress().highScore;

    sound.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted);

    this.keyDownHandler = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.keyUpHandler = (e: KeyboardEvent) => this.handleKeyUp(e);
    this.blurHandler = () => this.keysDown.clear();

    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    window.addEventListener('blur', this.blurHandler);

    // Prepare animated attract background
    this.loadLevel(0, false, false, true);
    this.screen = 'TITLE_MENU';
    this.emitHud();
    this.startLoop();
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    sound.stopMusic();
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    window.removeEventListener('blur', this.blurHandler);
  }

  public updateSettings(next: GameSettings): void {
    this.settings = next;
    sound.setVolumes(next.musicVolume, next.sfxVolume, next.muted);
    this.emitHud();
  }

  public setTouchInput(partial: Partial<InputState>): void {
    this.touchInput = { ...this.touchInput, ...partial };
  }

  public startGame(levelIdx: number, coop: boolean): void {
    sound.unlock();
    sound.playMenuClick();
    this.coop = coop;
    this.campaignScore = 0;
    this.highScore = loadProgress().highScore;
    this.loadLevel(levelIdx, coop, true, false);
    this.screen = 'PLAYING';
    sound.playMusic(this.level.biome);
    this.emitHud();
  }

  public restartLevel(): void {
    sound.unlock();
    sound.playMenuClick();
    this.loadLevel(this.levelIndex, this.coop, true, false);
    this.screen = 'PLAYING';
    sound.playMusic(this.level.biome);
    this.emitHud();
  }

  public nextLevel(): void {
    sound.unlock();
    sound.playMenuClick();
    if (this.levelIndex < LEVELS.length - 1) {
      this.loadLevel(this.levelIndex + 1, this.coop, false, false);
      this.screen = 'PLAYING';
      sound.playMusic(this.level.biome);
      this.emitHud();
    } else {
      this.returnToMenu();
    }
  }

  public togglePause(): void {
    if (this.screen === 'PLAYING') {
      this.screen = 'PAUSED';
      sound.playMenuClick();
      this.emitHud();
    } else if (this.screen === 'PAUSED') {
      this.screen = 'PLAYING';
      sound.playMenuClick();
      this.lastTs = performance.now();
      this.emitHud();
    }
  }

  public returnToMenu(): void {
    sound.playMenuClick();
    this.screen = 'TITLE_MENU';
    this.loadLevel(0, false, false, true);
    sound.playMusic('MENU');
    this.emitHud();
  }

  public unlockAudioAndMenuMusic(): void {
    sound.unlock();
    if (this.screen === 'TITLE_MENU') {
      sound.playMusic('MENU');
    }
  }

  public getScreen(): GameScreen {
    return this.screen;
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const code = e.code;
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(code)
    ) {
      e.preventDefault();
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (this.screen === 'PLAYING' || this.screen === 'PAUSED') {
        this.togglePause();
        return;
      }
    }

    if (code === 'KeyM') {
      this.settings = { ...this.settings, muted: !this.settings.muted };
      sound.setVolumes(this.settings.musicVolume, this.settings.sfxVolume, this.settings.muted);
      this.emitHud();
      return;
    }

    sound.unlock();
    this.keysDown.add(code);
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keysDown.delete(e.code);
  }

  private readP1Input(): InputState {
    const k = this.keysDown;
    const t = this.touchInput;
    const left = k.has('KeyA') || (!this.coop && k.has('ArrowLeft')) || Boolean(t.left);
    const right = k.has('KeyD') || (!this.coop && k.has('ArrowRight')) || Boolean(t.right);
    const up = k.has('KeyW') || (!this.coop && k.has('ArrowUp')) || Boolean(t.up);
    const down = k.has('KeyS') || (!this.coop && k.has('ArrowDown')) || Boolean(t.down);
    const jump = k.has('Space') || Boolean(t.jump);
    const shoot = k.has('KeyJ') || (!this.coop && k.has('KeyF')) || Boolean(t.shoot);
    const grenade = k.has('KeyK') || (!this.coop && k.has('KeyG')) || Boolean(t.grenadePressed);

    const jumpPressed = jump && !this.p1PrevJump;
    const grenadePressed = grenade && !this.p1PrevGrenade;
    this.p1PrevJump = jump;
    this.p1PrevGrenade = grenade;

    return { left, right, up, down, jump, jumpPressed, shoot, grenadePressed };
  }

  private readP2Input(): InputState {
    const k = this.keysDown;
    const left = k.has('ArrowLeft');
    const right = k.has('ArrowRight');
    const up = k.has('ArrowUp');
    const down = k.has('ArrowDown');
    const jump = k.has('Numpad0') || k.has('Enter') || k.has('ShiftRight');
    const shoot = k.has('Numpad1') || k.has('KeyZ') || k.has('Numpad4');
    const grenade = k.has('Numpad2') || k.has('KeyX') || k.has('Numpad5');

    const jumpPressed = jump && !this.p2PrevJump;
    const grenadePressed = grenade && !this.p2PrevGrenade;
    this.p2PrevJump = jump;
    this.p2PrevGrenade = grenade;

    return { left, right, up, down, jump, jumpPressed, shoot, grenadePressed };
  }

  private createPlayer(id: 1 | 2, x: number, y: number, carry?: Player): Player {
    const diff = DIFFICULTY_MODS[this.settings.difficulty];
    return {
      id,
      active: true,
      x,
      y,
      w: PLAYER_WIDTH,
      h: PLAYER_HEIGHT,
      vx: 0,
      vy: 0,
      facing: 1,
      aimX: 1,
      aimY: 0,
      onGround: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      crouching: false,
      dropThroughTimer: 0,
      hp: diff.maxHp,
      maxHp: diff.maxHp,
      lives: carry ? Math.max(diff.lives, carry.lives) : diff.lives,
      invulnTimer: 1.0,
      respawnTimer: 0,
      dead: false,
      weapon: carry ? carry.weapon : 'PISTOL',
      ammo: carry
        ? { ...carry.ammo }
        : {
            PISTOL: -1,
            MACHINE_GUN: 0,
            SHOTGUN: 0,
            LASER: 0,
            ROCKET: 0,
          },
      grenades: carry ? Math.max(3, carry.grenades) : 3,
      maxGrenades: 9,
      fireCooldown: 0,
      grenadeCooldown: 0,
      muzzleFlash: 0,
      runFrame: 0,
      hurtFlash: 0,
      score: carry ? carry.score : 0,
      kills: carry ? carry.kills : 0,
      standingPlatformId: null,
    };
  }

  private loadLevel(index: number, coop: boolean, freshPlayers: boolean, isAttract: boolean): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.level = LEVELS[this.levelIndex];
    this.camX = 0;
    this.shakeMag = 0;
    this.bossLocked = false;
    this.bossWarningTimer = 0;
    this.elapsedTime = 0;
    this.levelClearBonus = 0;
    this.levelClearTime = 0;
    this.hitstop = 0;

    this.lastCheckpointX = 48;
    this.lastCheckpointY = this.level.groundY - PLAYER_HEIGHT - 6;
    this.checkpointCountReached = 0;

    const prevP1 = !freshPlayers ? this.players[0] : undefined;
    const prevP2 = !freshPlayers ? this.players[1] : undefined;

    this.players = [this.createPlayer(1, 48, this.lastCheckpointY, prevP1)];
    if (coop && !isAttract) {
      this.players.push(this.createPlayer(2, 24, this.lastCheckpointY, prevP2));
    }

    const diff = DIFFICULTY_MODS[this.settings.difficulty];

    this.enemies = this.level.enemies.map((sp) => {
      const stats = this.getEnemyStats(sp.type);
      return {
        id: this.nextEnemyId++,
        type: sp.type,
        x: sp.x,
        y: sp.y,
        w: stats.w,
        h: stats.h,
        vx: 0,
        vy: 0,
        hp: Math.round(stats.hp * diff.enemyHp),
        maxHp: Math.round(stats.hp * diff.enemyHp),
        facing: sp.facing || -1,
        patrolMin: sp.patrolMin ?? sp.x - 60,
        patrolMax: sp.patrolMax ?? sp.x + 60,
        baseY: sp.y,
        fireTimer: 0.7 + Math.random() * 0.9,
        animTimer: Math.random() * 5,
        flash: 0,
        active: false,
        dead: false,
        scoreValue: stats.score,
        jumpTimer: 1.5 + Math.random() * 1.5,
      };
    });

    this.barrels = this.level.barrels.map((b, i) => ({
      id: i + 1,
      x: b.x,
      y: b.y,
      w: 14,
      h: 18,
      hp: 20,
      exploded: false,
      flash: 0,
    }));

    this.checkpoints = this.level.checkpoints.map((c, i) => ({
      id: i + 1,
      x: c.x,
      y: c.y,
      activated: false,
      animTimer: 0,
    }));

    this.movingPlatforms = this.level.movingPlatforms.map((mp) => ({
      x: mp.x,
      y: mp.y,
      w: mp.w,
      h: mp.h,
      startX: mp.x,
      startY: mp.y,
      endX: mp.endX,
      endY: mp.endY,
      speed: mp.speed,
      phase: mp.phase ?? 0,
      vx: 0,
      vy: 0,
    }));

    this.pickups = this.level.pickups.map((pk) => ({
      id: this.nextPickupId++,
      type: pk.type,
      x: pk.x,
      y: pk.y,
      vy: 0,
      onGround: true,
      life: 9999,
      bobPhase: Math.random() * Math.PI * 2,
    }));

    this.projectiles = [];
    this.grenades = [];
    this.particles = [];
    this.boss = this.createBoss(this.level);
  }

  private getEnemyStats(type: Enemy['type']): { w: number; h: number; hp: number; score: number } {
    switch (type) {
      case 'SOLDIER':
        return { w: 14, h: 26, hp: 32, score: 150 };
      case 'RUNNER':
        return { w: 14, h: 24, hp: 22, score: 180 };
      case 'HEAVY':
        return { w: 20, h: 30, hp: 85, score: 350 };
      case 'DRONE':
        return { w: 22, h: 18, hp: 38, score: 220 };
      case 'TURRET':
        return { w: 20, h: 20, hp: 62, score: 250 };
      case 'ALIEN':
        return { w: 18, h: 26, hp: 46, score: 260 };
    }
  }

  private createBoss(lvl: LevelDef): Boss {
    const diff = DIFFICULTY_MODS[this.settings.difficulty];
    const maxHp = Math.round(lvl.bossMaxHp * diff.enemyHp);
    const arenaRight = lvl.bossArenaX + VIRTUAL_WIDTH;

    if (lvl.bossType === 'IRON_VIPER') {
      return {
        type: lvl.bossType,
        name: lvl.bossName,
        title: lvl.bossTitle,
        x: arenaRight - 130,
        y: 64,
        w: 88,
        h: 46,
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        phase: 1,
        state: 'HOVER',
        stateTimer: 2.5,
        attackTimer: 1.0,
        patternIndex: 0,
        flash: 0,
        facing: -1,
        active: false,
        defeated: false,
        deathTimer: 0,
        turrets: [],
        beamActive: false,
        beamAngle: 0,
        baseY: 64,
        introTimer: 0,
      };
    }

    if (lvl.bossType === 'SANDSTORM_MK4') {
      return {
        type: lvl.bossType,
        name: lvl.bossName,
        title: lvl.bossTitle,
        x: arenaRight - 130,
        y: lvl.groundY - 62,
        w: 96,
        h: 62,
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        phase: 1,
        state: 'ROLL',
        stateTimer: 2.2,
        attackTimer: 1.1,
        patternIndex: 0,
        flash: 0,
        facing: -1,
        active: false,
        defeated: false,
        deathTimer: 0,
        turrets: [],
        beamActive: false,
        beamAngle: 0,
        baseY: lvl.groundY - 62,
        introTimer: 0,
      };
    }

    if (lvl.bossType === 'FOUNDRY_WARDEN') {
      return {
        type: lvl.bossType,
        name: lvl.bossName,
        title: lvl.bossTitle,
        x: arenaRight - 120,
        y: lvl.groundY - 84,
        w: 76,
        h: 84,
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        phase: 1,
        state: 'MARCH',
        stateTimer: 2.6,
        attackTimer: 1.0,
        patternIndex: 0,
        flash: 0,
        facing: -1,
        active: false,
        defeated: false,
        deathTimer: 0,
        turrets: [],
        beamActive: false,
        beamAngle: 0,
        baseY: lvl.groundY - 84,
        introTimer: 0,
      };
    }

    if (lvl.bossType === 'XENO_LEVIATHAN') {
      return {
        type: lvl.bossType,
        name: lvl.bossName,
        title: lvl.bossTitle,
        x: arenaRight - 118,
        y: 82,
        w: 78,
        h: 82,
        vx: 0,
        vy: 0,
        hp: maxHp,
        maxHp,
        phase: 1,
        state: 'FLOAT',
        stateTimer: 2.4,
        attackTimer: 0.9,
        patternIndex: 0,
        flash: 0,
        facing: -1,
        active: false,
        defeated: false,
        deathTimer: 0,
        turrets: [],
        beamActive: false,
        beamAngle: 0,
        baseY: 82,
        introTimer: 0,
      };
    }

    // OVERLORD CORE
    return {
      type: lvl.bossType,
      name: lvl.bossName,
      title: lvl.bossTitle,
      x: arenaRight - 112,
      y: lvl.groundY - 124,
      w: 84,
      h: 120,
      vx: 0,
      vy: 0,
      hp: maxHp,
      maxHp,
      phase: 1,
      state: 'SIEGE',
      stateTimer: 2.8,
      attackTimer: 0.85,
      patternIndex: 0,
      flash: 0,
      facing: -1,
      active: false,
      defeated: false,
      deathTimer: 0,
      turrets: [
        { id: 'TOP', offsetX: -4, offsetY: 16, w: 22, h: 18, hp: 160, maxHp: 160, fireTimer: 1.0, flash: 0, destroyed: false },
        { id: 'BOT', offsetX: -4, offsetY: 86, w: 22, h: 18, hp: 160, maxHp: 160, fireTimer: 1.5, flash: 0, destroyed: false },
      ],
      beamActive: false,
      beamAngle: 0,
      baseY: lvl.groundY - 124,
      introTimer: 0,
    };
  }

  private startLoop(): void {
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (this.screen === 'PLAYING' || this.screen === 'TITLE_MENU') {
        this.update(dt, this.screen === 'TITLE_MENU');
      } else if (this.screen === 'LEVEL_CLEAR' || this.screen === 'VICTORY') {
        this.updateParticles(dt * 0.6);
        this.time += dt;
      }

      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number, isAttract: boolean): void {
    this.time += dt;

    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }

    if (!isAttract) {
      this.elapsedTime += dt;
    }

    if (this.shakeMag > 0) {
      this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
    }

    if (this.bossWarningTimer > 0) {
      this.bossWarningTimer -= dt;
    }

    // Update moving platforms
    for (const mp of this.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      const t = (Math.sin(this.time * mp.speed + mp.phase) + 1) / 2;
      mp.x = mp.startX + (mp.endX - mp.startX) * t;
      mp.y = mp.startY + (mp.endY - mp.startY) * t;
      mp.vx = (mp.x - prevX) / dt;
      mp.vy = (mp.y - prevY) / dt;
    }

    // Update players
    if (isAttract) {
      this.updateAttractBot(dt);
    } else {
      const p1Input = this.readP1Input();
      this.updatePlayer(this.players[0], p1Input, dt);
      if (this.players[1]) {
        const p2Input = this.readP2Input();
        this.updatePlayer(this.players[1], p2Input, dt);
      }
    }

    // Update camera
    this.updateCamera(dt, isAttract);

    // Checkpoints
    if (!isAttract) {
      for (const cp of this.checkpoints) {
        if (cp.activated) continue;
        for (const p of this.players) {
          if (!p.dead && Math.abs(p.x - cp.x) < 28) {
            cp.activated = true;
            this.lastCheckpointX = cp.x - 8;
            this.lastCheckpointY = cp.y - PLAYER_HEIGHT - 8;
            this.checkpointCountReached++;
            sound.playCheckpoint();
            const tr = getTranslations(this.settings.language);
            this.spawnFloatingText(cp.x, cp.y - 40, tr.checkpoint, '#6ee7b7');
            break;
          }
        }
      }
    }

    // Boss activation trigger
    if (!isAttract && this.boss && !this.boss.active && !this.boss.defeated) {
      if (this.players.some((p) => !p.dead && p.x >= this.level.bossArenaX + 60)) {
        this.bossLocked = true;
        this.boss.active = true;
        this.boss.introTimer = 1.6;
        this.bossWarningTimer = 2.0;
        sound.playBossWarning();
        sound.playMusic('BOSS');
      }
    }

    this.updateEnemies(dt, isAttract);
    if (!isAttract && this.boss && this.boss.active) {
      this.updateBoss(dt);
    }
    this.updateProjectiles(dt);
    this.updateGrenades(dt);
    this.updatePickups(dt);
    this.updateParticles(dt);

    // Flash decay on barrels
    for (const b of this.barrels) {
      if (b.flash > 0) b.flash -= dt;
    }

    // Check game over
    if (!isAttract && this.players.every((p) => p.dead && p.lives <= 0 && p.respawnTimer <= 0)) {
      this.handleGameOver();
    }

    // Throttled HUD updates to React (~20Hz)
    if (!isAttract) {
      this.hudTimer += dt;
      if (this.hudTimer >= 0.05) {
        this.hudTimer = 0;
        this.emitHud();
      }
    }
  }

  private updateAttractBot(dt: number): void {
    const p = this.players[0];
    if (!p) return;
    p.hp = p.maxHp;
    p.invulnTimer = 0;
    const input = emptyInput();
    input.right = true;
    input.shoot = Math.sin(this.time * 2.5) > -0.2;
    if (Math.sin(this.time * 1.3) > 0.86 && p.onGround) {
      input.jump = true;
      input.jumpPressed = true;
    }
    this.updatePlayer(p, input, dt);
    if (p.x > 1650) {
      p.x = 60;
      p.y = this.level.groundY - PLAYER_HEIGHT - 4;
      this.camX = 0;
      for (const e of this.enemies) {
        e.dead = false;
        e.hp = e.maxHp;
        e.active = false;
      }
    }
  }

  private updatePlayer(p: Player, input: InputState, dt: number): void {
    if (p.dead) {
      if (p.lives > 0) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.dead = false;
          p.hp = p.maxHp;
          p.x = Math.max(this.camX + 20, this.lastCheckpointX);
          p.y = this.lastCheckpointY - 24;
          p.vx = 0;
          p.vy = 0;
          p.invulnTimer = INVULN_DURATION + 0.8;
          p.weapon = 'PISTOL';
          p.grenades = Math.max(p.grenades, 2);
        }
      }
      return;
    }

    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hurtFlash > 0) p.hurtFlash -= dt;
    if (p.muzzleFlash > 0) p.muzzleFlash -= dt;
    if (p.fireCooldown > 0) p.fireCooldown -= dt;
    if (p.grenadeCooldown > 0) p.grenadeCooldown -= dt;
    if (p.dropThroughTimer > 0) p.dropThroughTimer -= dt;

    // Horizontal movement
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;

    if (moveDir !== 0) {
      p.facing = moveDir as 1 | -1;
    }

    const wantCrouch = input.down && p.onGround && moveDir === 0;
    if (wantCrouch !== p.crouching) {
      const oldBottom = p.y + p.h;
      p.crouching = wantCrouch;
      p.h = p.crouching ? PLAYER_CROUCH_HEIGHT : PLAYER_HEIGHT;
      p.y = oldBottom - p.h;
    }

    const speed = p.crouching ? 0 : PLAYER_SPEED;
    p.vx = moveDir * speed;
    if (moveDir !== 0 && p.onGround) {
      p.runFrame += dt;
    }

    // 8-way aim vector
    let ax = 0;
    let ay = 0;
    if (input.up) {
      ay = -1;
      ax = moveDir;
    } else if (input.down && !p.onGround) {
      ay = 1;
      ax = moveDir;
    } else {
      ax = p.facing;
      ay = 0;
    }
    const alen = Math.hypot(ax, ay) || 1;
    p.aimX = ax / alen;
    p.aimY = ay / alen;

    // Coyote time & jump buffer
    if (p.onGround) {
      p.coyoteTimer = COYOTE_TIME;
    } else {
      p.coyoteTimer -= dt;
    }

    if (input.jumpPressed) {
      if (input.down && p.onGround && p.y + p.h < this.level.groundY - 4) {
        p.dropThroughTimer = 0.24;
        p.onGround = false;
        p.y += 4;
      } else {
        p.jumpBufferTimer = JUMP_BUFFER_TIME;
      }
    } else {
      p.jumpBufferTimer -= dt;
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = -PLAYER_JUMP_SPEED * (this.level.gravityScale < 1 ? 0.96 : 1);
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      sound.playJump();
      this.spawnDust(p.x + p.w / 2, p.y + p.h, 4);
    }

    // Variable jump height cut
    if (!input.jump && p.vy < -110) {
      p.vy *= 0.88;
    }

    // Gravity
    p.vy += GRAVITY * this.level.gravityScale * dt;
    if (p.vy > 420) p.vy = 420;

    // Carry on moving platform
    if (p.standingPlatformId !== null) {
      const mp = this.movingPlatforms[p.standingPlatformId];
      if (mp) {
        p.x += mp.vx * dt;
      }
    }

    // Horizontal move & clamp
    p.x += p.vx * dt;
    const minX = this.bossLocked ? this.level.bossArenaX + 6 : this.camX + 4;
    const maxX = this.bossLocked
      ? this.level.bossArenaX + VIRTUAL_WIDTH - p.w - 6
      : this.level.length - p.w - 8;
    p.x = Math.max(minX, Math.min(maxX, p.x));

    // Vertical move & platform collision
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;
    p.standingPlatformId = null;

    if (p.vy >= 0) {
      // Static platforms
      for (const plat of this.level.platforms) {
        if (p.x + p.w <= plat.x + 2 || p.x >= plat.x + plat.w - 2) continue;
        if (plat.oneWay && p.dropThroughTimer > 0) continue;
        if (prevBottom <= plat.y + 6 && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
          break;
        }
      }

      // Moving platforms
      if (!p.onGround && p.dropThroughTimer <= 0) {
        for (let i = 0; i < this.movingPlatforms.length; i++) {
          const mp = this.movingPlatforms[i];
          if (p.x + p.w <= mp.x + 2 || p.x >= mp.x + mp.w - 2) continue;
          if (prevBottom <= mp.y + 8 && p.y + p.h >= mp.y) {
            p.y = mp.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.standingPlatformId = i;
            break;
          }
        }
      }
    }

    // Fall safety
    if (p.y > VIRTUAL_HEIGHT + 30) {
      this.damagePlayer(p, 35);
      p.y = this.level.groundY - PLAYER_HEIGHT - 40;
      p.vy = -120;
    }

    // Hazard collisions
    for (const h of this.level.hazards) {
      if (rectsOverlap(p.x + 2, p.y + 2, p.w - 4, p.h - 2, h.x, h.y, h.w, h.h)) {
        this.damagePlayer(p, 16);
      }
    }

    // Shooting
    if (input.shoot && p.fireCooldown <= 0) {
      this.firePlayerWeapon(p);
    }

    // Throwing grenade
    if (input.grenadePressed && p.grenadeCooldown <= 0 && p.grenades > 0) {
      p.grenades--;
      p.grenadeCooldown = 0.45;
      this.grenades.push({
        x: p.x + p.w / 2 + p.facing * 6,
        y: p.y + 6,
        vx: p.facing * GRENADE_SPEED_X + p.vx * 0.25,
        vy: input.up ? GRENADE_SPEED_Y * 1.25 : GRENADE_SPEED_Y,
        ownerId: p.id,
        timer: GRENADE_FUSE,
        bounces: 0,
        rotation: 0,
      });
      sound.playJump();
    }
  }

  private firePlayerWeapon(p: Player): void {
    const w = WEAPONS[p.weapon];
    p.fireCooldown = w.fireRate;
    p.muzzleFlash = 0.06;

    const muzzleX = p.x + p.w / 2 + p.aimX * 13;
    const muzzleY = p.y + (p.crouching ? 4 : 9) + p.aimY * 13;
    const baseAngle = Math.atan2(p.aimY, p.aimX);

    for (let i = 0; i < w.pellets; i++) {
      const spreadOff =
        w.pellets === 1
          ? (Math.random() - 0.5) * w.spread
          : ((i / (w.pellets - 1)) - 0.5) * w.spread + (Math.random() - 0.5) * 0.04;
      const ang = baseAngle + spreadOff;
      this.projectiles.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(ang) * w.speed,
        vy: Math.sin(ang) * w.speed,
        r: p.weapon === 'ROCKET' ? 4 : p.weapon === 'LASER' ? 3 : 2.5,
        damage: w.damage,
        fromPlayer: true,
        ownerId: p.id,
        weapon: p.weapon,
        color: w.color,
        glow: w.glow,
        life: p.weapon === 'SHOTGUN' ? 0.36 : 1.1,
        piercing: w.piercing,
        explosiveRadius: w.explosiveRadius,
        hitIds: new Set(),
        kind: p.weapon === 'LASER' ? 'LASER' : p.weapon === 'ROCKET' ? 'ROCKET' : 'BULLET',
      });
    }

    // Eject shell casing
    if (p.weapon !== 'LASER' && p.weapon !== 'ROCKET') {
      this.particles.push({
        x: p.x + p.w / 2,
        y: p.y + 8,
        vx: -p.facing * (28 + Math.random() * 24),
        vy: -55 - Math.random() * 35,
        size: 2,
        color: '#facc15',
        alpha: 1,
        life: 0.45,
        maxLife: 0.45,
        gravity: 260,
        kind: 'SHELL',
      });
    }

    sound.playShoot(p.weapon);

    if (p.weapon !== 'PISTOL') {
      p.ammo[p.weapon]--;
      if (p.ammo[p.weapon] <= 0) {
        p.ammo[p.weapon] = 0;
        p.weapon = 'PISTOL';
      }
    }
  }

  private updateCamera(dt: number, isAttract: boolean): void {
    if (this.bossLocked) {
      const target = this.level.bossArenaX;
      this.camX += (target - this.camX) * Math.min(1, dt * 6);
      return;
    }

    const alive = this.players.filter((p) => !p.dead);
    if (alive.length === 0) return;

    const leadX = Math.max(...alive.map((p) => p.x));
    const target = Math.max(0, Math.min(this.level.bossArenaX, leadX - (isAttract ? 140 : 165)));
    if (target > this.camX || isAttract) {
      this.camX += (target - this.camX) * Math.min(1, dt * 5.5);
    }
  }

  private updateEnemies(dt: number, isAttract: boolean): void {
    const diff = DIFFICULTY_MODS[this.settings.difficulty];

    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.flash > 0) e.flash -= dt;

      if (e.x < this.camX + VIRTUAL_WIDTH + 60 && e.x > this.camX - 100) {
        e.active = true;
      }
      if (!e.active) continue;

      e.animTimer += dt;
      const target = this.getNearestPlayer(e.x, e.y);
      const dx = target ? target.x - e.x : -100;
      const dy = target ? target.y - e.y : 0;
      const dist = Math.hypot(dx, dy);

      if (e.type === 'SOLDIER') {
        e.vx = e.facing * 26;
        e.x += e.vx * dt;
        if (e.x < e.patrolMin) e.facing = 1;
        if (e.x > e.patrolMax) e.facing = -1;
        if (dist < 260 && target) {
          e.facing = dx >= 0 ? 1 : -1;
          e.fireTimer -= dt;
          if (e.fireTimer <= 0 && !isAttract) {
            e.fireTimer = (1.65 + Math.random() * 0.7) * diff.enemyFireRate;
            this.fireEnemyBullet(e.x + e.w / 2, e.y + 10, e.facing, 0, 145, 11 * diff.enemyDmg, '#fb923c');
          }
        }
      } else if (e.type === 'RUNNER') {
        if (target) e.facing = dx >= 0 ? 1 : -1;
        e.x += e.facing * 78 * dt;
        e.x = Math.max(e.patrolMin, Math.min(e.patrolMax, e.x));
        if (e.x === e.patrolMin) e.facing = 1;
        if (e.x === e.patrolMax) e.facing = -1;
        e.jumpTimer -= dt;
        if (e.jumpTimer <= 0 && e.y >= this.level.groundY - e.h - 2) {
          e.vy = -175;
          e.jumpTimer = 1.8 + Math.random() * 1.4;
        }
        e.vy += GRAVITY * dt;
        e.y += e.vy * dt;
        if (e.y > this.level.groundY - e.h) {
          e.y = this.level.groundY - e.h;
          e.vy = 0;
        }
      } else if (e.type === 'HEAVY') {
        if (target) e.facing = dx >= 0 ? 1 : -1;
        if (dist > 110 && dist < 290) {
          e.x += e.facing * 20 * dt;
          e.x = Math.max(e.patrolMin, Math.min(e.patrolMax, e.x));
        }
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && dist < 280 && !isAttract) {
          e.fireTimer = 1.8 * diff.enemyFireRate;
          for (const spread of [-0.14, 0, 0.14]) {
            const ang = (e.facing === 1 ? 0 : Math.PI) + spread;
            this.fireEnemyBullet(
              e.x + e.w / 2,
              e.y + 12,
              Math.cos(ang),
              Math.sin(ang),
              160,
              12 * diff.enemyDmg,
              '#ef4444'
            );
          }
        }
      } else if (e.type === 'DRONE') {
        e.x += e.facing * 52 * dt;
        if (e.x < e.patrolMin) e.facing = 1;
        if (e.x > e.patrolMax) e.facing = -1;
        e.y = e.baseY + Math.sin(this.time * 3.2 + e.id) * 14;
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && dist < 270 && target && !isAttract) {
          e.fireTimer = 1.7 * diff.enemyFireRate;
          const len = dist || 1;
          this.fireEnemyBullet(e.x + e.w / 2, e.y + e.h, dx / len, dy / len, 138, 10 * diff.enemyDmg, '#38bdf8');
        }
      } else if (e.type === 'TURRET') {
        if (target) e.facing = dx >= 0 ? 1 : -1;
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && dist < 300 && target && !isAttract) {
          e.fireTimer = 1.45 * diff.enemyFireRate;
          const len = dist || 1;
          this.fireEnemyBullet(
            e.x + e.w / 2,
            e.y + 7,
            dx / len,
            dy / len,
            165,
            12 * diff.enemyDmg,
            '#fde047'
          );
        }
      } else if (e.type === 'ALIEN') {
        if (target) e.facing = dx >= 0 ? 1 : -1;
        e.x += e.facing * 48 * dt;
        e.x = Math.max(e.patrolMin, Math.min(e.patrolMax, e.x));
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && dist < 260 && target && !isAttract) {
          e.fireTimer = 1.55 * diff.enemyFireRate;
          const len = dist || 1;
          this.fireEnemyBullet(e.x + e.w / 2, e.y + 8, dx / len, dy / len, 150, 12 * diff.enemyDmg, '#34d399', 'ACID');
        }
      }

      // Contact damage with players
      if (!isAttract) {
        for (const p of this.players) {
          if (!p.dead && rectsOverlap(p.x + 2, p.y + 2, p.w - 4, p.h - 4, e.x + 1, e.y + 1, e.w - 2, e.h - 2)) {
            this.damagePlayer(p, e.type === 'RUNNER' || e.type === 'ALIEN' ? 16 : 12);
          }
        }
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b) return;
    if (b.flash > 0) b.flash -= dt;

    if (b.defeated) {
      b.deathTimer -= dt;
      if (Math.random() < 0.45) {
        this.spawnExplosion(
          b.x + Math.random() * b.w,
          b.y + Math.random() * b.h,
          28,
          false
        );
      }
      if (b.deathTimer <= 0) {
        this.completeLevel();
      }
      return;
    }

    if (b.introTimer > 0) {
      b.introTimer -= dt;
      return;
    }

    const hpRatio = b.hp / b.maxHp;
    const newPhase: 1 | 2 | 3 = hpRatio < 0.34 ? 3 : hpRatio < 0.67 ? 2 : 1;
    if (newPhase > b.phase) {
      b.phase = newPhase;
      this.shakeMag = Math.max(this.shakeMag, 9);
      this.spawnExplosion(b.x + b.w / 2, b.y + b.h / 2, 42, true);
      const tr = getTranslations(this.settings.language);
      this.spawnFloatingText(b.x + b.w / 2, b.y - 8, `${tr.phase} ${newPhase}`, '#fde047');
    }

    const diff = DIFFICULTY_MODS[this.settings.difficulty];
    const arenaLeft = this.level.bossArenaX + 20;
    const arenaRight = this.level.bossArenaX + VIRTUAL_WIDTH - b.w - 18;
    const target = this.getNearestPlayer(b.x + b.w / 2, b.y + b.h / 2);

    b.stateTimer -= dt;
    b.attackTimer -= dt;

    if (b.type === 'IRON_VIPER') {
      // Helicopter strafing & hovering
      const speedMult = b.phase === 3 ? 1.55 : b.phase === 2 ? 1.25 : 1;
      b.x = (arenaLeft + arenaRight) / 2 + Math.sin(this.time * 0.9 * speedMult) * 140;
      b.y = b.baseY + Math.sin(this.time * 2.2 * speedMult) * 20;
      if (b.attackTimer <= 0 && target) {
        b.attackTimer = (b.phase === 3 ? 0.65 : 1.05) * diff.enemyFireRate;
        const dx = target.x - b.x;
        const dy = target.y - (b.y + 34);
        const len = Math.hypot(dx, dy) || 1;
        this.fireEnemyBullet(b.x + 14, b.y + 38, dx / len, dy / len, 175, 13 * diff.enemyDmg, '#fb923c');
        if (b.phase >= 2) {
          // Twin rockets
          this.fireEnemyBullet(b.x + 28, b.y + 42, dx / len - 0.12, dy / len, 145, 15 * diff.enemyDmg, '#ef4444');
          this.fireEnemyBullet(b.x + 28, b.y + 42, dx / len + 0.12, dy / len, 145, 15 * diff.enemyDmg, '#ef4444');
        }
      }
    } else if (b.type === 'SANDSTORM_MK4') {
      // Heavy siege tank rolling back & forth with mortar arcs
      const speed = b.phase === 3 ? 62 : b.phase === 2 ? 44 : 30;
      if (b.state === 'ROLL') {
        b.x -= speed * dt;
        if (b.x <= arenaLeft + 80) b.state = 'REVERSE';
      } else {
        b.x += speed * 0.8 * dt;
        if (b.x >= arenaRight) b.state = 'ROLL';
      }
      if (b.attackTimer <= 0) {
        b.attackTimer = (b.phase === 3 ? 0.8 : 1.2) * diff.enemyFireRate;
        // Main cannon
        this.fireEnemyBullet(b.x - 20, b.y + 12, -1, 0, 195, 15 * diff.enemyDmg, '#fde047');
        // High-arc mortar
        this.projectiles.push({
          x: b.x + b.w - 26,
          y: b.y - 6,
          vx: -110 - Math.random() * 140,
          vy: -210 - Math.random() * 60,
          r: 4,
          damage: 16 * diff.enemyDmg,
          fromPlayer: false,
          color: '#f97316',
          glow: '#ea580c',
          life: 2.5,
          kind: 'MORTAR',
          gravity: 340,
          explosiveRadius: 28,
        });
      }
    } else if (b.type === 'FOUNDRY_WARDEN') {
      // Mech with laser sweep & missile volley
      b.x = arenaRight - 30 + Math.sin(this.time * 0.7) * 55;
      if (b.stateTimer <= 0) {
        b.patternIndex = (b.patternIndex + 1) % 3;
        b.beamActive = b.patternIndex === 1;
        b.stateTimer = b.beamActive ? 2.2 : 2.6;
        b.beamAngle = 0.25;
      }
      if (b.beamActive) {
        b.beamAngle = Math.sin(this.time * 2.2) * 0.32;
        this.checkBossBeamHit(b);
      }
      if (b.attackTimer <= 0 && !b.beamActive) {
        b.attackTimer = (b.phase === 3 ? 0.65 : 0.95) * diff.enemyFireRate;
        const count = b.phase === 3 ? 5 : 3;
        for (let i = 0; i < count; i++) {
          const ang = Math.PI + (i - (count - 1) / 2) * 0.22;
          this.fireEnemyBullet(b.x + 4, b.y + 36, Math.cos(ang), Math.sin(ang), 165, 14 * diff.enemyDmg, '#f97316');
        }
      }
    } else if (b.type === 'XENO_LEVIATHAN') {
      // Alien hive mother weaving vertically with acid spreads
      b.y = b.baseY + Math.sin(this.time * (b.phase === 3 ? 2.1 : 1.4)) * 42;
      b.x = arenaRight - 28 + Math.cos(this.time * 0.8) * 38;
      if (b.attackTimer <= 0) {
        b.attackTimer = (b.phase === 3 ? 0.7 : 1.0) * diff.enemyFireRate;
        const fan = b.phase === 3 ? 5 : 3;
        for (let i = 0; i < fan; i++) {
          const ang = Math.PI + (i - (fan - 1) / 2) * 0.25;
          this.fireEnemyBullet(b.x + 16, b.y + 40, Math.cos(ang), Math.sin(ang), 158, 13 * diff.enemyDmg, '#34d399', 'ACID');
        }
        if (b.phase >= 2 && this.enemies.filter((e) => !e.dead && e.active).length < 4 && Math.random() < 0.28) {
          this.enemies.push({
            id: this.nextEnemyId++,
            type: 'DRONE',
            x: b.x - 10,
            y: b.y + 10,
            w: 22,
            h: 18,
            vx: 0,
            vy: 0,
            hp: 26,
            maxHp: 26,
            facing: -1,
            patrolMin: this.level.bossArenaX + 20,
            patrolMax: this.level.bossArenaX + VIRTUAL_WIDTH - 40,
            baseY: 75 + Math.random() * 50,
            fireTimer: 1.2,
            animTimer: 0,
            flash: 0,
            active: true,
            dead: false,
            scoreValue: 100,
            jumpTimer: 2,
          });
        }
      }
    } else {
      // OVERLORD CORE (3-phase final dreadnought)
      for (const t of b.turrets) {
        if (t.destroyed) continue;
        if (t.flash > 0) t.flash -= dt;
        t.fireTimer -= dt;
        if (t.fireTimer <= 0 && target) {
          t.fireTimer = (b.phase === 3 ? 0.95 : 1.45) * diff.enemyFireRate;
          const tx = b.x + t.offsetX;
          const ty = b.y + t.offsetY + 9;
          const dx = target.x - tx;
          const dy = target.y - ty;
          const len = Math.hypot(dx, dy) || 1;
          this.fireEnemyBullet(tx, ty, dx / len, dy / len, 175, 13 * diff.enemyDmg, '#ef4444');
        }
      }

      if (b.stateTimer <= 0) {
        b.patternIndex = (b.patternIndex + 1) % (b.phase >= 2 ? 3 : 2);
        b.beamActive = b.patternIndex === 1;
        b.stateTimer = b.beamActive ? 2.4 : 2.6;
      }

      if (b.beamActive) {
        b.beamAngle = Math.sin(this.time * (b.phase === 3 ? 2.8 : 1.9)) * 0.42;
        this.checkBossBeamHit(b);
      }

      if (b.attackTimer <= 0 && !b.beamActive) {
        b.attackTimer = (b.phase === 3 ? 0.52 : b.phase === 2 ? 0.72 : 1.0) * diff.enemyFireRate;
        const volley = b.phase === 3 ? 7 : 5;
        for (let i = 0; i < volley; i++) {
          const ang = Math.PI + (i - (volley - 1) / 2) * 0.2;
          this.fireEnemyBullet(b.x + 22, b.y + 58, Math.cos(ang), Math.sin(ang), 165, 14 * diff.enemyDmg, '#f43f5e', 'PLASMA');
        }
      }
    }

    // Contact damage
    for (const p of this.players) {
      if (!p.dead && rectsOverlap(p.x + 2, p.y + 2, p.w - 4, p.h - 4, b.x + 4, b.y + 4, b.w - 8, b.h - 8)) {
        this.damagePlayer(p, 18);
      }
    }
  }

  private checkBossBeamHit(b: Boss): void {
    const startX = b.x + 18;
    const startY = b.type === 'OVERLORD_CORE' ? b.y + 58 : b.y + 38;
    const dirX = -Math.cos(b.beamAngle);
    const dirY = -Math.sin(b.beamAngle);

    for (const p of this.players) {
      if (p.dead || p.invulnTimer > 0) continue;
      const px = p.x + p.w / 2 - startX;
      const py = p.y + p.h / 2 - startY;
      const proj = px * dirX + py * dirY;
      if (proj > 0 && proj < 380) {
        const perp = Math.abs(px * -dirY + py * dirX);
        if (perp < 12) {
          this.damagePlayer(p, 18);
        }
      }
    }
  }

  private fireEnemyBullet(
    x: number,
    y: number,
    dx: number,
    dy: number,
    speed: number,
    damage: number,
    color: string,
    kind: Projectile['kind'] = 'BULLET'
  ): void {
    this.projectiles.push({
      x,
      y,
      vx: dx * speed,
      vy: dy * speed,
      r: kind === 'PLASMA' ? 4 : 3,
      damage,
      fromPlayer: false,
      color,
      glow: color,
      life: 2.8,
      kind,
    });
    sound.playEnemyShoot();
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      if (pr.gravity) pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.kind === 'ROCKET' && Math.random() < 0.7) {
        this.particles.push({
          x: pr.x,
          y: pr.y,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 16,
          size: 3,
          color: '#cbd5e1',
          alpha: 0.7,
          life: 0.25,
          maxLife: 0.25,
          gravity: -15,
          kind: 'SMOKE',
        });
      }

      let remove =
        pr.life <= 0 ||
        pr.x < this.camX - 40 ||
        pr.x > this.camX + VIRTUAL_WIDTH + 60 ||
        pr.y < -40 ||
        pr.y > VIRTUAL_HEIGHT + 30;

      // Ground collision for mortars/rockets
      if (!remove && pr.y >= this.level.groundY) {
        if (pr.explosiveRadius) {
          this.spawnExplosion(pr.x, pr.y, pr.explosiveRadius, pr.fromPlayer);
        }
        remove = true;
      }

      if (!remove && pr.fromPlayer) {
        // Hit barrels
        for (const b of this.barrels) {
          if (b.exploded) continue;
          if (rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, b.x, b.y, b.w, b.h)) {
            b.hp -= pr.damage;
            b.flash = 0.08;
            if (b.hp <= 0) {
              this.explodeBarrel(b, pr.ownerId || 1);
            }
            if (!pr.piercing) remove = true;
            break;
          }
        }

        // Hit enemies
        if (!remove) {
          for (const e of this.enemies) {
            if (e.dead) continue;
            if (pr.hitIds?.has(e.id)) continue;
            if (rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, e.x, e.y, e.w, e.h)) {
              pr.hitIds?.add(e.id);
              this.damageEnemy(e, pr.damage, pr.ownerId || 1);
              this.spawnSparks(pr.x, pr.y, pr.color, 4);
              if (pr.explosiveRadius) {
                this.spawnExplosion(pr.x, pr.y, pr.explosiveRadius, true, pr.ownerId);
                remove = true;
              } else if (!pr.piercing) {
                remove = true;
              }
              if (remove) break;
            }
          }
        }

        // Hit boss & turrets
        if (!remove && this.boss && this.boss.active && !this.boss.defeated && this.boss.introTimer <= 0) {
          const b = this.boss;
          for (const t of b.turrets) {
            if (t.destroyed) continue;
            const tx = b.x + t.offsetX;
            const ty = b.y + t.offsetY;
            if (rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, tx, ty, t.w, t.h)) {
              t.hp -= pr.damage;
              t.flash = 0.08;
              sound.playHit(true);
              this.spawnSparks(pr.x, pr.y, '#fef08a', 4);
              if (t.hp <= 0) {
                t.destroyed = true;
                this.addScore(pr.ownerId || 1, 500);
                this.spawnExplosion(tx + t.w / 2, ty + t.h / 2, 34, true);
              }
              remove = true;
              break;
            }
          }

          if (!remove && rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, b.x, b.y, b.w, b.h)) {
            b.hp -= pr.damage;
            b.flash = 0.05;
            sound.playHit(false);
            this.spawnSparks(pr.x, pr.y, pr.color, 4);
            if (pr.explosiveRadius) {
              this.spawnExplosion(pr.x, pr.y, pr.explosiveRadius, true, pr.ownerId);
            }
            if (b.hp <= 0) {
              this.defeatBoss(b, pr.ownerId || 1);
            }
            remove = true;
          }
        }
      } else if (!remove && !pr.fromPlayer) {
        for (const p of this.players) {
          if (p.dead) continue;
          if (rectsOverlap(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, p.x + 2, p.y + 2, p.w - 4, p.h - 2)) {
            this.damagePlayer(p, pr.damage);
            if (pr.explosiveRadius) {
              this.spawnExplosion(pr.x, pr.y, pr.explosiveRadius, false);
            }
            remove = true;
            break;
          }
        }
      }

      if (remove) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateGrenades(dt: number): void {
    for (let i = this.grenades.length - 1; i >= 0; i--) {
      const g = this.grenades[i];
      g.timer -= dt;
      g.vy += GRAVITY * 0.9 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;

      if (g.y >= this.level.groundY - 4) {
        g.y = this.level.groundY - 4;
        g.vy = -Math.abs(g.vy) * 0.45;
        g.vx *= 0.65;
        g.bounces++;
        if (Math.abs(g.vy) > 35) sound.playGrenadeBounce();
      }

      if (g.timer <= 0) {
        this.spawnExplosion(g.x, g.y, GRENADE_RADIUS, true, g.ownerId, GRENADE_DAMAGE);
        this.grenades.splice(i, 1);
      }
    }
  }

  private updatePickups(dt: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (!pk.onGround) {
        pk.vy += GRAVITY * 0.8 * dt;
        pk.y += pk.vy * dt;
        if (pk.y >= this.level.groundY - 14) {
          pk.y = this.level.groundY - 14;
          pk.vy = 0;
          pk.onGround = true;
        }
      }

      for (const p of this.players) {
        if (p.dead) continue;
        if (rectsOverlap(p.x, p.y, p.w, p.h, pk.x - 2, pk.y - 2, 18, 16)) {
          this.applyPickup(p, pk.type);
          this.pickups.splice(i, 1);
          break;
        }
      }
    }
  }

  private applyPickup(p: Player, type: PickupType): void {
    sound.playPickup(type === 'EXTRA_LIFE');
    const tr = getTranslations(this.settings.language);
    if (type === 'HEALTH') {
      p.hp = Math.min(p.maxHp, p.hp + 40);
      this.spawnFloatingText(p.x, p.y - 8, '+40 HP', '#10b981');
    } else if (type === 'GRENADE') {
      p.grenades = Math.min(p.maxGrenades, p.grenades + 3);
      this.spawnFloatingText(p.x, p.y - 8, `+3 ${tr.grn}`, '#bef264');
    } else if (type === 'EXTRA_LIFE') {
      p.lives++;
      this.spawnFloatingText(p.x, p.y - 8, '1UP', '#fde047');
    } else {
      const wid = type as WeaponId;
      p.weapon = wid;
      p.ammo[wid] = Math.min(250, p.ammo[wid] + WEAPONS[wid].ammoPerPickup);
      this.spawnFloatingText(p.x, p.y - 8, tr.weapons[wid].shortName, WEAPONS[wid].color);
    }
    this.addScore(p.id, 100);
  }

  private damageEnemy(e: Enemy, dmg: number, ownerId: 1 | 2): void {
    if (e.dead) return;
    e.hp -= dmg;
    e.flash = 0.08;
    sound.playHit(e.type === 'HEAVY');
    if (e.hp <= 0) {
      e.dead = true;
      const killer = this.players.find((p) => p.id === ownerId);
      if (killer) killer.kills++;
      this.addScore(ownerId, e.scoreValue);
      this.spawnExplosion(e.x + e.w / 2, e.y + e.h / 2, e.type === 'HEAVY' ? 28 : 18, false);
      this.spawnFloatingText(e.x, e.y - 4, `+${e.scoreValue}`, '#fde68a');

      // Occasional supply drop
      if (Math.random() < 0.24) {
        const pool: PickupType[] = ['HEALTH', 'GRENADE', 'MACHINE_GUN', 'SHOTGUN', 'LASER', 'ROCKET'];
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        this.pickups.push({
          id: this.nextPickupId++,
          type: chosen,
          x: e.x,
          y: e.y,
          vy: -110,
          onGround: false,
          life: 14,
          bobPhase: Math.random() * 6,
        });
      }
    }
  }

  private damagePlayer(p: Player, dmg: number): void {
    if (p.dead || p.invulnTimer > 0) return;
    p.hp -= Math.round(dmg);
    p.hurtFlash = 0.14;
    p.invulnTimer = 0.65;
    this.shakeMag = Math.max(this.shakeMag, 5);
    sound.playPlayerHurt();
    this.spawnSparks(p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 6);

    if (p.hp <= 0) {
      p.hp = 0;
      p.lives--;
      p.dead = true;
      p.respawnTimer = p.lives > 0 ? RESPAWN_DELAY : 0;
      this.spawnExplosion(p.x + p.w / 2, p.y + p.h / 2, 26, false);
    }
  }

  private explodeBarrel(b: Barrel, ownerId: 1 | 2): void {
    if (b.exploded) return;
    b.exploded = true;
    this.spawnExplosion(b.x + b.w / 2, b.y + b.h / 2, 62, true, ownerId, 110);
  }

  private spawnExplosion(
    x: number,
    y: number,
    radius: number,
    damagesEnemies: boolean,
    ownerId: 1 | 2 = 1,
    damage = 65
  ): void {
    sound.playExplosion(radius > 40);
    this.shakeMag = Math.max(this.shakeMag, radius > 40 ? 9 : 5);
    if (radius > 40) this.hitstop = 0.03;

    // Expanding shockwave ring
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: radius * 0.25,
      color: '#fde047',
      alpha: 0.9,
      life: 0.24,
      maxLife: 0.24,
      gravity: 0,
      kind: 'RING',
    });

    // Fireballs & smoke
    const count = Math.min(26, Math.round(radius * 0.45));
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * radius * 2.2;
      const isSmoke = i > count * 0.55;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isSmoke ? 25 : 0),
        size: isSmoke ? 6 + Math.random() * 6 : 3 + Math.random() * 5,
        color: isSmoke
          ? '#374151'
          : i % 3 === 0
          ? '#fef08a'
          : i % 2 === 0
          ? '#f97316'
          : '#dc2626',
        alpha: 1,
        life: isSmoke ? 0.55 + Math.random() * 0.35 : 0.22 + Math.random() * 0.24,
        maxLife: isSmoke ? 0.8 : 0.42,
        gravity: isSmoke ? -20 : 120,
        kind: isSmoke ? 'SMOKE' : 'DEBRIS',
      });
    }

    if (damagesEnemies) {
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x + e.w / 2 - x, e.y + e.h / 2 - y) <= radius) {
          this.damageEnemy(e, damage, ownerId);
        }
      }
      for (const b of this.barrels) {
        if (b.exploded) continue;
        if (Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y) <= radius) {
          this.explodeBarrel(b, ownerId);
        }
      }
      if (this.boss && this.boss.active && !this.boss.defeated && this.boss.introTimer <= 0) {
        const bx = this.boss.x + this.boss.w / 2;
        const by = this.boss.y + this.boss.h / 2;
        if (Math.hypot(bx - x, by - y) <= radius + Math.max(this.boss.w, this.boss.h) * 0.45) {
          this.boss.hp -= damage;
          this.boss.flash = 0.08;
          if (this.boss.hp <= 0) {
            this.defeatBoss(this.boss, ownerId);
          }
        }
      }
    }
  }

  private defeatBoss(b: Boss, ownerId: 1 | 2): void {
    if (b.defeated) return;
    b.hp = 0;
    b.defeated = true;
    b.beamActive = false;
    b.deathTimer = 2.2;
    this.addScore(ownerId, 2000 + this.levelIndex * 500);
    this.spawnExplosion(b.x + b.w / 2, b.y + b.h / 2, 72, false);
    sound.playExplosion(true);
    this.shakeMag = 14;
  }

  private completeLevel(): void {
    const totalScore = this.getTotalScore();
    const totalKills = this.getTotalKills();
    const bonus = 500 + this.levelIndex * 250;
    this.levelClearBonus = bonus;
    this.levelClearTime = this.elapsedTime;
    if (this.players[0]) this.players[0].score += bonus;
    this.campaignScore = totalScore + bonus;

    const saved = recordLevelResult(this.level.id, this.campaignScore, totalKills, true);
    this.highScore = saved.highScore;

    sound.playVictory();
    this.screen = this.levelIndex === LEVELS.length - 1 ? 'VICTORY' : 'LEVEL_CLEAR';
    this.emitHud();
  }

  private handleGameOver(): void {
    const totalScore = this.getTotalScore();
    const totalKills = this.getTotalKills();
    const saved = recordLevelResult(this.level.id, totalScore, totalKills, false);
    this.highScore = saved.highScore;
    this.screen = 'GAME_OVER';
    this.emitHud();
  }

  private spawnSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2,
        color,
        alpha: 1,
        life: 0.18 + Math.random() * 0.12,
        maxLife: 0.3,
        gravity: 160,
        kind: 'SPARK',
      });
    }
  }

  private spawnDust(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y - 1,
        vx: (Math.random() - 0.5) * 35,
        vy: -12 - Math.random() * 18,
        size: 2 + Math.random() * 2,
        color: '#cbd5e1',
        alpha: 0.65,
        life: 0.25,
        maxLife: 0.25,
        gravity: -10,
        kind: 'SMOKE',
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: -26,
      size: 8,
      color,
      alpha: 1,
      life: 0.85,
      maxLife: 0.85,
      gravity: 0,
      kind: 'TEXT',
      text,
    });
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (pt.kind === 'RING') {
        pt.size += dt * 190;
        pt.alpha = pt.life / pt.maxLife;
      } else {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.alpha = pt.life / pt.maxLife;
      }
    }
  }

  private getNearestPlayer(x: number, y: number): Player | null {
    let best: Player | null = null;
    let bestD = Infinity;
    for (const p of this.players) {
      if (p.dead) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  private addScore(playerId: 1 | 2, points: number): void {
    const p = this.players.find((pl) => pl.id === playerId) || this.players[0];
    if (p) p.score += points;
    const total = this.getTotalScore();
    if (total > this.highScore) this.highScore = total;
  }

  private getTotalScore(): number {
    return this.players.reduce((s, p) => s + p.score, 0);
  }

  private getTotalKills(): number {
    return this.players.reduce((s, p) => s + p.kills, 0);
  }

  private emitHud(): void {
    const p1 = this.players[0];
    if (!p1) return;
    const p2 = this.players[1] || null;
    const tr = getTranslations(this.settings.language);
    const lvlTr = tr.levels[this.level.id];

    this.onHudUpdate({
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelCode: lvlTr ? lvlTr.code : this.level.code,
      levelName: lvlTr ? lvlTr.name : this.level.name,
      biome: this.level.biome,
      coop: this.coop,
      score: this.getTotalScore(),
      highScore: this.highScore,
      kills: this.getTotalKills(),
      elapsedTime: this.elapsedTime,
      difficulty: this.settings.difficulty,
      checkpointReached: this.checkpointCountReached,
      totalCheckpoints: this.checkpoints.length,
      p1: {
        id: 1,
        hp: p1.hp,
        maxHp: p1.maxHp,
        lives: p1.lives,
        weapon: p1.weapon,
        weaponName: tr.weapons[p1.weapon].shortName,
        ammo: p1.weapon === 'PISTOL' ? -1 : p1.ammo[p1.weapon],
        grenades: p1.grenades,
        score: p1.score,
        kills: p1.kills,
        dead: p1.dead,
        respawning: p1.dead && p1.lives > 0,
      },
      p2: p2
        ? {
            id: 2,
            hp: p2.hp,
            maxHp: p2.maxHp,
            lives: p2.lives,
            weapon: p2.weapon,
            weaponName: tr.weapons[p2.weapon].shortName,
            ammo: p2.weapon === 'PISTOL' ? -1 : p2.ammo[p2.weapon],
            grenades: p2.grenades,
            score: p2.score,
            kills: p2.kills,
            dead: p2.dead,
            respawning: p2.dead && p2.lives > 0,
          }
        : null,
      boss:
        this.boss && this.boss.active
          ? {
              active: this.boss.active,
              name: this.boss.name,
              title: lvlTr ? lvlTr.bossTitle : this.boss.title,
              hp: Math.max(0, Math.round(this.boss.hp)),
              maxHp: this.boss.maxHp,
              phase: this.boss.phase,
              warning: this.bossWarningTimer > 0,
              defeated: this.boss.defeated,
            }
          : null,
      levelClearBonus: this.levelClearBonus,
      levelClearTime: this.levelClearTime,
      muted: this.settings.muted,
      progress: Math.min(1, Math.max(0, this.camX / Math.max(1, this.level.bossArenaX))),
    });
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.save();

    // Screen shake offset
    const sx =
      this.settings.screenShake && this.shakeMag > 0.2
        ? (Math.random() - 0.5) * this.shakeMag * 2
        : 0;
    const sy =
      this.settings.screenShake && this.shakeMag > 0.2
        ? (Math.random() - 0.5) * this.shakeMag * 2
        : 0;
    ctx.translate(Math.round(sx), Math.round(sy));

    drawBackground(ctx, this.level.biome, this.camX, this.time);

    // Environment props behind actors
    for (const pr of this.level.props) {
      drawProp(ctx, pr, this.camX);
    }

    // Platforms
    for (const plat of this.level.platforms) {
      drawPlatform(ctx, plat, this.camX, this.level.biome);
    }

    // Moving platforms
    for (const mp of this.movingPlatforms) {
      drawMovingPlatform(ctx, mp, this.camX, this.time);
    }

    // Hazards
    for (const h of this.level.hazards) {
      drawHazard(ctx, h, this.camX, this.time);
    }

    // Checkpoints
    for (const cp of this.checkpoints) {
      drawCheckpoint(ctx, cp, this.camX, this.time);
    }

    // Explosive barrels
    for (const b of this.barrels) {
      drawBarrel(ctx, b, this.camX);
    }

    // Pickups
    for (const pk of this.pickups) {
      drawPickup(ctx, pk, this.camX, this.time);
    }

    // Enemies
    for (const e of this.enemies) {
      drawEnemy(ctx, e, this.camX, this.time);
    }

    // Boss
    if (this.boss && this.boss.active) {
      drawBoss(ctx, this.boss, this.camX, this.time);
    }

    // Players
    for (const p of this.players) {
      drawPlayer(ctx, p, this.camX, this.time);
    }

    // Grenades
    for (const g of this.grenades) {
      drawGrenade(ctx, g, this.camX);
    }

    // Projectiles
    for (const pr of this.projectiles) {
      const px = Math.round(pr.x - this.camX);
      const py = Math.round(pr.y);
      if (pr.kind === 'LASER') {
        const ang = Math.atan2(pr.vy, pr.vx);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = pr.glow;
        ctx.fillRect(-10, -2, 16, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-8, -1, 12, 2);
        ctx.restore();
      } else if (pr.kind === 'ROCKET') {
        const ang = Math.atan2(pr.vy, pr.vx);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = '#475569';
        ctx.fillRect(-6, -2, 10, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(3, -2, 4, 4);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-9, -1, 3, 2);
        ctx.restore();
      } else {
        ctx.fillStyle = pr.glow;
        ctx.fillRect(px - pr.r, py - pr.r, pr.r * 2, pr.r * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - pr.r + 1, py - pr.r + 1, Math.max(1, pr.r), Math.max(1, pr.r));
      }
    }

    // Particles
    for (const pt of this.particles) {
      const px = Math.round(pt.x - this.camX);
      const py = Math.round(pt.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.alpha));
      if (pt.kind === 'RING') {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === 'TEXT' && pt.text) {
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#09090b';
        ctx.fillText(pt.text, px + 1, py + 1);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, px, py);
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(px - pt.size / 2, py - pt.size / 2, pt.size, pt.size);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
