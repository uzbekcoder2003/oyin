import type { BiomeId, WeaponId } from './types';

type MusicTrack = 'MENU' | BiomeId | 'BOSS';

interface TrackDef {
  tempo: number; // steps per minute
  bass: number[];
  lead: number[];
  wave: OscillatorType;
  bassWave: OscillatorType;
}

const NOTE_FREQ: Record<number, number> = {
  0: 0,
  36: 65.41, 38: 73.42, 39: 77.78, 40: 82.41, 41: 87.31, 43: 98.0, 44: 103.83, 45: 110.0, 46: 116.54, 48: 130.81,
  50: 146.83, 51: 155.56, 52: 164.81, 53: 174.61, 55: 196.0, 56: 207.65, 57: 220.0, 58: 233.08, 60: 261.63,
  62: 293.66, 63: 311.13, 64: 329.63, 65: 349.23, 67: 392.0, 68: 415.3, 69: 440.0, 70: 466.16, 72: 523.25,
  74: 587.33, 75: 622.25, 76: 659.25, 77: 698.46, 79: 783.99,
};

const TRACKS: Record<MusicTrack, TrackDef> = {
  MENU: {
    tempo: 260,
    bass: [45, 0, 45, 45, 41, 0, 41, 41, 43, 0, 43, 43, 40, 0, 43, 40],
    lead: [69, 0, 72, 0, 76, 74, 72, 0, 69, 0, 67, 69, 64, 0, 0, 0],
    wave: 'sawtooth',
    bassWave: 'triangle',
  },
  JUNGLE: {
    tempo: 330,
    bass: [40, 40, 47, 40, 40, 40, 43, 45, 40, 40, 47, 40, 38, 38, 43, 45],
    lead: [64, 67, 69, 0, 72, 71, 67, 0, 64, 67, 74, 0, 72, 69, 67, 0],
    wave: 'square',
    bassWave: 'triangle',
  },
  DESERT: {
    tempo: 310,
    bass: [38, 0, 38, 41, 44, 0, 41, 38, 38, 0, 45, 44, 41, 0, 40, 38],
    lead: [62, 65, 68, 69, 68, 65, 62, 0, 69, 70, 74, 0, 70, 69, 65, 62],
    wave: 'sawtooth',
    bassWave: 'square',
  },
  FACTORY: {
    tempo: 350,
    bass: [36, 36, 36, 48, 36, 36, 39, 43, 41, 41, 41, 48, 39, 39, 43, 46],
    lead: [60, 0, 63, 60, 67, 65, 63, 60, 65, 0, 68, 65, 70, 67, 63, 0],
    wave: 'square',
    bassWave: 'sawtooth',
  },
  ALIEN: {
    tempo: 320,
    bass: [45, 0, 52, 46, 45, 0, 51, 48, 41, 0, 48, 43, 40, 0, 46, 44],
    lead: [69, 76, 70, 69, 74, 0, 75, 76, 68, 72, 69, 0, 64, 68, 70, 0],
    wave: 'triangle',
    bassWave: 'sawtooth',
  },
  BASE: {
    tempo: 380,
    bass: [40, 40, 40, 52, 41, 41, 41, 53, 43, 43, 43, 55, 44, 44, 47, 52],
    lead: [64, 67, 71, 76, 74, 71, 69, 67, 72, 76, 79, 0, 76, 74, 72, 71],
    wave: 'square',
    bassWave: 'sawtooth',
  },
  BOSS: {
    tempo: 420,
    bass: [40, 40, 52, 40, 41, 41, 53, 41, 40, 40, 52, 40, 39, 39, 46, 51],
    lead: [64, 64, 71, 64, 72, 71, 69, 64, 67, 67, 74, 67, 75, 74, 71, 67],
    wave: 'sawtooth',
    bassWave: 'square',
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicVolume = 0.35;
  private sfxVolume = 0.65;
  private muted = false;
  private currentTrack: MusicTrack | null = null;
  private musicTimer: number | null = null;
  private step = 0;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setVolumes(music: number, sfx: number, muted: boolean): void {
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.muted = muted;
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private get effectiveSfx(): number {
    return this.muted ? 0 : this.sfxVolume;
  }

  private get effectiveMusic(): number {
    return this.muted ? 0 : this.musicVolume;
  }

  public playMusic(track: MusicTrack): void {
    if (this.currentTrack === track && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTrack = track;
    this.step = 0;
    const def = TRACKS[track];
    const intervalMs = Math.max(95, Math.round(60000 / def.tempo));
    this.musicTimer = window.setInterval(() => {
      this.tickMusic();
    }, intervalMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentTrack = null;
  }

  private tickMusic(): void {
    if (!this.ctx || this.ctx.state !== 'running' || !this.currentTrack) return;
    const vol = this.effectiveMusic;
    if (vol <= 0.01) return;

    const def = TRACKS[this.currentTrack];
    const i = this.step % def.bass.length;
    const now = this.ctx.currentTime;
    const stepSec = Math.max(0.08, 60 / def.tempo);

    // Bass
    const bFreq = NOTE_FREQ[def.bass[i]];
    if (bFreq) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = def.bassWave;
      osc.frequency.setValueAtTime(bFreq, now);
      gain.gain.setValueAtTime(0.08 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * 0.88);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + stepSec * 0.9);
    }

    // Lead
    const lFreq = NOTE_FREQ[def.lead[i]];
    if (lFreq) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = def.wave;
      osc.frequency.setValueAtTime(lFreq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);
      gain.gain.setValueAtTime(0.045 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepSec * 0.85);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + stepSec * 0.88);
    }

    // Crisp arcade percussion tick
    if (this.noiseBuffer && (i % 4 === 2 || (this.currentTrack === 'BOSS' && i % 2 === 1))) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(i % 4 === 2 ? 2200 : 5000, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime((i % 4 === 2 ? 0.04 : 0.02) * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 0.065);
    }

    this.step++;
  }

  public playShoot(weapon: WeaponId): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const now = this.ctx.currentTime;
    const vol = this.effectiveSfx;

    if (weapon === 'PISTOL') {
      this.tone(420, 110, 0.075, 'square', 0.1 * vol);
      this.noise(0.04, 1800, 0.08 * vol);
    } else if (weapon === 'MACHINE_GUN') {
      this.tone(360 + Math.random() * 80, 95, 0.055, 'sawtooth', 0.09 * vol);
      this.noise(0.035, 1400, 0.09 * vol);
    } else if (weapon === 'SHOTGUN') {
      this.tone(180, 45, 0.16, 'sawtooth', 0.15 * vol);
      this.noise(0.14, 900, 0.18 * vol);
    } else if (weapon === 'LASER') {
      this.tone(1100, 240, 0.11, 'sine', 0.12 * vol);
      this.tone(860, 180, 0.09, 'triangle', 0.06 * vol);
    } else if (weapon === 'ROCKET') {
      this.tone(160, 60, 0.22, 'sawtooth', 0.14 * vol);
      this.noise(0.22, 650, 0.14 * vol);
    }
    void now;
  }

  public playEnemyShoot(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    this.tone(260, 100, 0.06, 'square', 0.045 * this.effectiveSfx);
  }

  public playJump(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    this.tone(190, 420, 0.11, 'triangle', 0.09 * this.effectiveSfx);
  }

  public playHit(heavy = false): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    this.tone(heavy ? 120 : 210, 55, heavy ? 0.09 : 0.045, 'square', (heavy ? 0.09 : 0.05) * vol);
  }

  public playPlayerHurt(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    this.tone(220, 65, 0.24, 'sawtooth', 0.18 * vol);
    this.noise(0.16, 700, 0.14 * vol);
  }

  public playExplosion(large = false): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    const dur = large ? 0.55 : 0.3;
    this.tone(large ? 110 : 140, 28, dur, 'sawtooth', (large ? 0.22 : 0.16) * vol);
    this.noise(dur, large ? 420 : 680, (large ? 0.25 : 0.19) * vol);
  }

  public playGrenadeBounce(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    this.tone(480, 260, 0.04, 'triangle', 0.07 * this.effectiveSfx);
  }

  public playPickup(isGood = false): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    this.tone(520, 780, 0.08, 'square', 0.08 * vol, 0);
    this.tone(isGood ? 880 : 680, isGood ? 1240 : 980, 0.12, 'square', 0.08 * vol, 0.07);
  }

  public playCheckpoint(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    this.tone(440, 440, 0.08, 'triangle', 0.1 * vol, 0);
    this.tone(554, 554, 0.08, 'triangle', 0.1 * vol, 0.08);
    this.tone(659, 659, 0.16, 'triangle', 0.11 * vol, 0.16);
  }

  public playBossWarning(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    for (let i = 0; i < 3; i++) {
      this.tone(260, 180, 0.22, 'sawtooth', 0.1 * vol, i * 0.28);
    }
  }

  public playVictory(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    const vol = this.effectiveSfx;
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      this.tone(n, n, idx === 3 ? 0.35 : 0.11, 'square', 0.1 * vol, idx * 0.11);
    });
  }

  public playMenuClick(): void {
    if (!this.ctx || this.effectiveSfx <= 0.01) return;
    this.tone(640, 820, 0.045, 'triangle', 0.07 * this.effectiveSfx);
  }

  private tone(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  private noise(duration: number, cutoff: number, volume: number): void {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }
}

export const sound = new SoundEngine();
