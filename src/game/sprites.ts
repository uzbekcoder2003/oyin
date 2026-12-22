import { VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from './constants';
import type {
  Barrel,
  BiomeId,
  Boss,
  Checkpoint,
  Enemy,
  Grenade,
  LevelProp,
  MovingPlatform,
  Pickup,
  Platform,
  Player,
} from './types';

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  camX: number,
  time: number
): void {
  if (biome === 'JUNGLE') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    grad.addColorStop(0, '#0f292e');
    grad.addColorStop(0.45, '#1d4d44');
    grad.addColorStop(0.75, '#3b6e4c');
    grad.addColorStop(1, '#1c3325');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Moon / hazy sun
    px(ctx, 360 - (camX * 0.03) % 80, 26, 36, 36, '#d9f99d28');
    px(ctx, 366 - (camX * 0.03) % 80, 32, 24, 24, '#fef08a66');

    // Far mountains
    drawParallaxRidge(ctx, camX * 0.1, 130, 38, '#13312f', 90);
    // Distant jungle tree line
    drawParallaxRidge(ctx, camX * 0.22, 162, 24, '#184232', 42);
    // Tall canopy trunks
    const trunkStep = 74;
    const start = Math.floor((camX * 0.4) / trunkStep) * trunkStep;
    for (let wx = start - trunkStep; wx < start + VIRTUAL_WIDTH + trunkStep * 2; wx += trunkStep) {
      const sx = wx - camX * 0.4;
      px(ctx, sx, 40, 12, 190, '#112920');
      px(ctx, sx + 2, 40, 3, 190, '#1c3f2e');
      px(ctx, sx - 20, 24, 54, 28, '#173f2d');
      px(ctx, sx - 12, 18, 38, 18, '#23593d');
      // hanging vines
      px(ctx, sx + 22, 50, 2, 34 + ((wx * 7) % 24), '#1f5e3e');
    }
    // Misty ground fog
    ctx.fillStyle = 'rgba(134, 239, 172, 0.07)';
    ctx.fillRect(0, 188, VIRTUAL_WIDTH, 40);
  } else if (biome === 'DESERT') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    grad.addColorStop(0, '#451a03');
    grad.addColorStop(0.32, '#9a3412');
    grad.addColorStop(0.65, '#d97706');
    grad.addColorStop(1, '#78350f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Blazing desert sun
    px(ctx, 330, 34, 48, 48, '#fde68a33');
    px(ctx, 338, 42, 32, 32, '#fef08a');

    // Mesas
    drawParallaxMesas(ctx, camX * 0.08, 138, '#7c2d12');
    // Dunes
    drawParallaxRidge(ctx, camX * 0.2, 176, 20, '#b45309', 110);
    drawParallaxRidge(ctx, camX * 0.35, 196, 14, '#92400e', 75);

    // Blowing sandstorm streaks
    ctx.fillStyle = 'rgba(254, 243, 199, 0.16)';
    for (let i = 0; i < 24; i++) {
      const sy = (i * 19 + time * 14) % (VIRTUAL_HEIGHT - 40);
      const sx = ((i * 83 - time * (110 + (i % 4) * 35)) % VIRTUAL_WIDTH + VIRTUAL_WIDTH) % VIRTUAL_WIDTH;
      ctx.fillRect(sx, sy, 22 + (i % 3) * 14, 1);
    }
  } else if (biome === 'FACTORY') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    grad.addColorStop(0, '#111827');
    grad.addColorStop(0.5, '#1f2937');
    grad.addColorStop(0.85, '#3b1d14');
    grad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Distant steel girders & furnace glow windows
    const bayW = 96;
    const start = Math.floor((camX * 0.2) / bayW) * bayW;
    for (let wx = start - bayW; wx < start + VIRTUAL_WIDTH + bayW * 2; wx += bayW) {
      const sx = wx - camX * 0.2;
      px(ctx, sx, 0, 14, VIRTUAL_HEIGHT, '#0f172a');
      px(ctx, sx + 2, 0, 2, VIRTUAL_HEIGHT, '#334155');
      // Overhead catwalk
      px(ctx, sx, 54, bayW, 8, '#0f172a');
      // Furnace window
      const glowPulse = 0.55 + 0.2 * Math.sin(time * 3 + wx * 0.02);
      ctx.fillStyle = `rgba(249, 115, 22, ${glowPulse})`;
      ctx.fillRect(Math.round(sx + 28), 118, 42, 34);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
      ctx.fillRect(Math.round(sx + 34), 126, 30, 18);
      px(ctx, sx + 48, 118, 2, 34, '#0f172a');
      px(ctx, sx + 28, 134, 42, 2, '#0f172a');
      // Hanging lamp
      px(ctx, sx + 48, 62, 2, 16, '#475569');
      px(ctx, sx + 43, 78, 12, 4, '#64748b');
      px(ctx, sx + 45, 82, 8, 2, '#fef08a');
    }

    // Rising foundry embers
    for (let i = 0; i < 18; i++) {
      const ex = (i * 47 + Math.sin(time + i) * 12) % VIRTUAL_WIDTH;
      const ey = VIRTUAL_HEIGHT - ((time * (28 + (i % 4) * 10) + i * 31) % 160);
      px(ctx, ex, ey, 2, 2, i % 2 === 0 ? '#fb923c' : '#fde047');
    }
  } else if (biome === 'ALIEN') {
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    grad.addColorStop(0, '#070b1a');
    grad.addColorStop(0.45, '#112238');
    grad.addColorStop(0.75, '#0f3d4c');
    grad.addColorStop(1, '#12313b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Stars
    for (let i = 0; i < 45; i++) {
      const sx = (i * 53 + (camX * 0.02)) % VIRTUAL_WIDTH;
      const sy = (i * 29) % 120;
      const tw = Math.sin(time * 2 + i) > 0.3 ? 2 : 1;
      px(ctx, VIRTUAL_WIDTH - sx, sy, tw, tw, i % 3 === 0 ? '#a5f3fc' : '#e2e8f0');
    }

    // Twin ringed planet & moon
    px(ctx, 110, 34, 42, 42, '#0e7490');
    px(ctx, 114, 38, 30, 30, '#22d3ee55');
    px(ctx, 96, 52, 70, 5, '#67e8f944');
    px(ctx, 210, 54, 18, 18, '#a7f3d0aa');

    // Alien spire ridges
    drawParallaxRidge(ctx, camX * 0.14, 134, 44, '#0c2333', 64);
    drawParallaxRidge(ctx, camX * 0.28, 174, 24, '#0f3542', 46);

    // Floating bioluminescent spores
    for (let i = 0; i < 20; i++) {
      const sx = (i * 37 + Math.sin(time * 0.8 + i) * 18) % VIRTUAL_WIDTH;
      const sy = 140 + ((i * 23 - time * 10) % 90 + 90) % 90;
      px(ctx, sx, sy, 2, 2, i % 2 === 0 ? '#34d399' : '#67e8f9');
    }
  } else {
    // FINAL ENEMY BASE
    const grad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT);
    grad.addColorStop(0, '#09090b');
    grad.addColorStop(0.45, '#18181b');
    grad.addColorStop(0.8, '#2b1014');
    grad.addColorStop(1, '#3f1519');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Rotating searchlight beams
    for (let i = 0; i < 3; i++) {
      ctx.save();
      const bx = 90 + i * 160;
      const angle = Math.sin(time * 0.9 + i * 2.1) * 0.45;
      ctx.translate(bx, 220);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.06)';
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(-28, -240);
      ctx.lineTo(28, -240);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Distant citadel towers
    const step = 120;
    const start = Math.floor((camX * 0.16) / step) * step;
    for (let wx = start - step; wx < start + VIRTUAL_WIDTH + step * 2; wx += step) {
      const sx = wx - camX * 0.16;
      px(ctx, sx, 76, 48, 160, '#14161c');
      px(ctx, sx + 14, 48, 20, 28, '#14161c');
      px(ctx, sx + 22, 32, 3, 18, '#3f3f46');
      px(ctx, sx + 22, 30, 3, 3, Math.sin(time * 6 + wx) > 0 ? '#ef4444' : '#7f1d1d');
      // Red slit windows
      for (let row = 0; row < 4; row++) {
        px(ctx, sx + 10, 92 + row * 22, 8, 4, '#dc262688');
        px(ctx, sx + 30, 92 + row * 22, 8, 4, '#dc262688');
      }
    }

    // Subtle rain / ash diagonal streaks
    ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
    for (let i = 0; i < 28; i++) {
      const rx = ((i * 31 - time * 80) % VIRTUAL_WIDTH + VIRTUAL_WIDTH) % VIRTUAL_WIDTH;
      const ry = (i * 41 + time * 190) % VIRTUAL_HEIGHT;
      ctx.fillRect(rx, ry, 1, 9);
    }
  }
}

function drawParallaxRidge(
  ctx: CanvasRenderingContext2D,
  scroll: number,
  baseY: number,
  amp: number,
  color: string,
  step: number
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIRTUAL_HEIGHT);
  const start = Math.floor(scroll / step) * step;
  for (let x = start - step; x <= start + VIRTUAL_WIDTH + step * 2; x += step / 2) {
    const h = Math.abs(Math.sin(x * 0.017) * amp + Math.cos(x * 0.031) * (amp * 0.4));
    ctx.lineTo(x - scroll, baseY - h);
  }
  ctx.lineTo(VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawParallaxMesas(
  ctx: CanvasRenderingContext2D,
  scroll: number,
  baseY: number,
  color: string
): void {
  ctx.fillStyle = color;
  const step = 140;
  const start = Math.floor(scroll / step) * step;
  for (let x = start - step; x < start + VIRTUAL_WIDTH + step * 2; x += step) {
    const sx = x - scroll;
    const h = 34 + Math.abs((x * 13) % 36);
    const w = 64 + Math.abs((x * 7) % 36);
    px(ctx, sx, baseY - h, w, h + 100, color);
    px(ctx, sx - 12, baseY - h + 12, w + 24, h + 88, color);
    px(ctx, sx, baseY - h, w, 4, '#9a3412');
  }
}

export function drawProp(ctx: CanvasRenderingContext2D, p: LevelProp, camX: number): void {
  const x = Math.round(p.x - camX);
  const y = Math.round(p.y);
  if (x < -120 || x > VIRTUAL_WIDTH + 120) return;

  switch (p.kind) {
    case 'TREE':
      px(ctx, x - 4, y - 62, 9, 62, '#4b3621');
      px(ctx, x - 2, y - 62, 3, 62, '#6d4c2f');
      px(ctx, x - 22, y - 78, 44, 18, '#166534');
      px(ctx, x - 16, y - 88, 32, 14, '#15803d');
      px(ctx, x - 8, y - 92, 16, 8, '#22c55e');
      break;
    case 'SANDBAG':
      px(ctx, x - 18, y - 7, 36, 7, '#a89f78');
      px(ctx, x - 14, y - 13, 28, 6, '#c2b68c');
      px(ctx, x - 8, y - 18, 16, 5, '#d6cb9e');
      px(ctx, x - 18, y - 7, 36, 2, '#6b6346');
      px(ctx, x - 14, y - 13, 28, 1, '#6b6346');
      break;
    case 'BUNKER':
      px(ctx, x - 28, y - 34, 56, 34, '#3f4742');
      px(ctx, x - 32, y - 38, 64, 6, '#525b55');
      px(ctx, x - 20, y - 24, 40, 8, '#111613');
      px(ctx, x - 28, y - 6, 56, 6, '#282e2a');
      break;
    case 'WATCHTOWER':
      px(ctx, x - 16, y - 78, 4, 78, '#5c4028');
      px(ctx, x + 12, y - 78, 4, 78, '#5c4028');
      px(ctx, x - 14, y - 42, 28, 3, '#4a3320');
      px(ctx, x - 22, y - 90, 44, 14, '#3f4a3c');
      px(ctx, x - 24, y - 96, 48, 6, '#293027');
      px(ctx, x - 16, y - 86, 32, 6, '#1a2018');
      break;
    case 'CRATE':
      px(ctx, x - 10, y - 18, 20, 18, '#785a32');
      px(ctx, x - 10, y - 18, 20, 2, '#9c7847');
      px(ctx, x - 10, y - 10, 20, 2, '#5c4223');
      px(ctx, x - 2, y - 18, 4, 18, '#5c4223');
      break;
    case 'JEEP':
      px(ctx, x - 24, y - 18, 48, 12, '#92794d');
      px(ctx, x - 14, y - 28, 24, 10, '#6e5a37');
      px(ctx, x - 8, y - 26, 12, 6, '#1e293b');
      px(ctx, x - 18, y - 10, 11, 10, '#1c1917');
      px(ctx, x + 8, y - 10, 11, 10, '#1c1917');
      px(ctx, x - 15, y - 7, 5, 5, '#57534e');
      px(ctx, x + 11, y - 7, 5, 5, '#57534e');
      break;
    case 'APC':
      px(ctx, x - 34, y - 22, 68, 16, '#57534e');
      px(ctx, x - 22, y - 32, 36, 12, '#44403c');
      px(ctx, x + 12, y - 28, 22, 4, '#292524');
      px(ctx, x - 28, y - 8, 56, 8, '#1c1917');
      for (let i = 0; i < 4; i++) {
        px(ctx, x - 24 + i * 14, y - 6, 7, 5, '#44403c');
      }
      break;
    case 'PIPE':
      px(ctx, x - 10, y - 130, 20, 130, '#334155');
      px(ctx, x - 7, y - 130, 4, 130, '#64748b');
      px(ctx, x - 13, y - 40, 26, 6, '#475569');
      px(ctx, x - 13, y - 92, 26, 6, '#475569');
      break;
    case 'CRANE':
      px(ctx, x - 6, y - 120, 12, 120, '#ca8a04');
      px(ctx, x - 3, y - 120, 6, 120, '#854d0e');
      px(ctx, x - 28, y - 126, 68, 8, '#eab308');
      px(ctx, x + 28, y - 118, 2, 46, '#475569');
      px(ctx, x + 23, y - 72, 12, 8, '#64748b');
      break;
    case 'CRYSTAL':
      px(ctx, x - 8, y - 38, 16, 38, '#0891b2');
      px(ctx, x - 4, y - 48, 8, 14, '#22d3ee');
      px(ctx, x + 6, y - 24, 10, 24, '#0e7490');
      px(ctx, x - 14, y - 20, 8, 20, '#155e75');
      px(ctx, x - 2, y - 44, 3, 28, '#a5f3fc');
      break;
    case 'PILLAR':
      px(ctx, x - 12, y - 74, 24, 74, '#1e3a4c');
      px(ctx, x - 16, y - 78, 32, 6, '#2e5970');
      px(ctx, x - 16, y - 6, 32, 6, '#2e5970');
      px(ctx, x - 3, y - 60, 6, 40, '#2dd4bf55');
      break;
    case 'RADAR':
      px(ctx, x - 5, y - 54, 10, 54, '#475569');
      px(ctx, x - 18, y - 64, 36, 12, '#64748b');
      px(ctx, x - 14, y - 70, 28, 6, '#94a3b8');
      px(ctx, x - 2, y - 78, 4, 8, '#ef4444');
      break;
    case 'GATE':
      px(ctx, x - 20, y - 82, 8, 82, '#27272a');
      px(ctx, x + 12, y - 82, 8, 82, '#27272a');
      px(ctx, x - 24, y - 90, 48, 10, '#3f3f46');
      px(ctx, x - 14, y - 86, 28, 3, '#ef4444');
      break;
  }
}

export function drawPlatform(
  ctx: CanvasRenderingContext2D,
  plat: Platform,
  camX: number,
  biome: BiomeId
): void {
  const x = Math.round(plat.x - camX);
  const y = Math.round(plat.y);
  if (x + plat.w < -20 || x > VIRTUAL_WIDTH + 20) return;

  if (!plat.oneWay) {
    // Solid ground floor
    const palettes: Record<BiomeId, { top: string; sub: string; deep: string; detail: string }> = {
      JUNGLE: { top: '#3f7c3b', sub: '#3d2c1e', deep: '#241911', detail: '#5fa352' },
      DESERT: { top: '#eab308', sub: '#92400e', deep: '#451a03', detail: '#fde68a' },
      FACTORY: { top: '#64748b', sub: '#334155', deep: '#0f172a', detail: '#94a3b8' },
      ALIEN: { top: '#14b8a6', sub: '#1e293b', deep: '#0c1623', detail: '#5eead4' },
      BASE: { top: '#52525b', sub: '#27272a', deep: '#09090b', detail: '#ef4444' },
    };
    const pal = palettes[biome];
    px(ctx, x, y, plat.w, plat.h, pal.deep);
    px(ctx, x, y, plat.w, 16, pal.sub);
    px(ctx, x, y, plat.w, 5, pal.top);
    // Repeating surface tile marks
    const startTile = Math.floor(Math.max(0, camX - plat.x) / 16) * 16;
    const endTile = Math.min(plat.w, camX - plat.x + VIRTUAL_WIDTH + 32);
    for (let tx = startTile; tx < endTile; tx += 16) {
      px(ctx, x + tx, y + 1, 8, 2, pal.detail);
      px(ctx, x + tx + 4, y + 8, 4, 4, pal.deep);
      if (biome === 'FACTORY' || biome === 'BASE') {
        px(ctx, x + tx, y + 5, 1, 14, pal.deep);
      }
    }
    return;
  }

  // Elevated one-way platforms
  const topColor =
    plat.style === 'BRIDGE'
      ? '#a16207'
      : plat.style === 'ALIEN'
      ? '#2dd4bf'
      : plat.style === 'GRATE'
      ? '#94a3b8'
      : '#64748b';
  const bodyColor =
    plat.style === 'BRIDGE'
      ? '#451a03'
      : plat.style === 'ALIEN'
      ? '#134e4a'
      : '#1e293b';

  px(ctx, x, y, plat.w, plat.h, bodyColor);
  px(ctx, x, y, plat.w, 3, topColor);
  for (let tx = 4; tx < plat.w - 4; tx += 12) {
    px(ctx, x + tx, y + 5, 6, 3, topColor === '#a16207' ? '#713f12' : '#334155');
  }
  if (biome === 'FACTORY' || biome === 'BASE') {
    px(ctx, x, y + plat.h - 2, plat.w, 2, '#eab308');
  }
}

export function drawMovingPlatform(
  ctx: CanvasRenderingContext2D,
  mp: MovingPlatform,
  camX: number,
  time: number
): void {
  const x = Math.round(mp.x - camX);
  const y = Math.round(mp.y);
  if (x + mp.w < -20 || x > VIRTUAL_WIDTH + 20) return;

  px(ctx, x, y, mp.w, mp.h, '#1e293b');
  px(ctx, x, y, mp.w, 3, '#f59e0b');
  for (let tx = 0; tx < mp.w; tx += 12) {
    px(ctx, x + tx, y + 3, 6, 3, '#0f172a');
  }
  const glow = Math.sin(time * 12) > 0 ? '#38bdf8' : '#0284c7';
  px(ctx, x + 6, y + mp.h, 8, 3, glow);
  px(ctx, x + mp.w - 14, y + mp.h, 8, 3, glow);
}

export function drawHazard(
  ctx: CanvasRenderingContext2D,
  h: { x: number; y: number; w: number; h: number; kind: 'SPIKES' | 'LAVA' | 'ACID' | 'PISTON' },
  camX: number,
  time: number
): void {
  const x = Math.round(h.x - camX);
  if (x + h.w < -10 || x > VIRTUAL_WIDTH + 10) return;

  if (h.kind === 'SPIKES') {
    for (let tx = 0; tx < h.w; tx += 8) {
      px(ctx, x + tx, h.y + 4, 8, 4, '#64748b');
      px(ctx, x + tx + 2, h.y + 1, 4, 3, '#94a3b8');
      px(ctx, x + tx + 3, h.y - 2, 2, 3, '#e2e8f0');
    }
  } else if (h.kind === 'LAVA') {
    px(ctx, x, h.y, h.w, h.h + 10, '#b91c1c');
    px(ctx, x, h.y, h.w, 4, '#f97316');
    for (let tx = 0; tx < h.w; tx += 10) {
      const wave = Math.sin(time * 5 + tx) * 1.5;
      px(ctx, x + tx, h.y - 1 + wave, 6, 3, '#fde047');
    }
  } else if (h.kind === 'ACID') {
    px(ctx, x, h.y, h.w, h.h + 10, '#047857');
    px(ctx, x, h.y, h.w, 4, '#34d399');
    for (let tx = 0; tx < h.w; tx += 9) {
      const wave = Math.sin(time * 6 + tx) * 1.5;
      px(ctx, x + tx, h.y - 1 + wave, 5, 3, '#a7f3d0');
    }
  }
}

export function drawBarrel(ctx: CanvasRenderingContext2D, b: Barrel, camX: number): void {
  if (b.exploded) return;
  const x = Math.round(b.x - camX);
  const y = Math.round(b.y);
  if (x < -30 || x > VIRTUAL_WIDTH + 30) return;

  const body = b.flash > 0 ? '#fef08a' : '#dc2626';
  px(ctx, x, y, b.w, b.h, body);
  px(ctx, x + 2, y + 1, 3, b.h - 2, b.flash > 0 ? '#ffffff' : '#f87171');
  px(ctx, x, y + 3, b.w, 2, '#1f2937');
  px(ctx, x, y + b.h - 5, b.w, 2, '#1f2937');
  // Hazard stripe
  px(ctx, x + 4, y + 7, 6, 4, '#facc15');
  px(ctx, x + 6, y + 8, 2, 2, '#1f2937');
}

export function drawCheckpoint(
  ctx: CanvasRenderingContext2D,
  cp: Checkpoint,
  camX: number,
  time: number
): void {
  const x = Math.round(cp.x - camX);
  const y = Math.round(cp.y);
  if (x < -30 || x > VIRTUAL_WIDTH + 30) return;

  px(ctx, x - 2, y - 34, 4, 34, '#64748b');
  px(ctx, x - 6, y - 4, 12, 4, '#334155');
  const flagColor = cp.activated ? '#10b981' : '#f59e0b';
  const wave = Math.round(Math.sin(time * 7) * 1.5);
  px(ctx, x + 2, y - 33 + wave, 14, 9, flagColor);
  px(ctx, x + 2, y - 33 + wave, 14, 2, cp.activated ? '#6ee7b7' : '#fde68a');
  px(ctx, x - 1, y - 37, 2, 3, flagColor);
}

export function drawPickup(
  ctx: CanvasRenderingContext2D,
  pk: Pickup,
  camX: number,
  time: number
): void {
  const x = Math.round(pk.x - camX);
  const bob = Math.round(Math.sin(time * 5 + pk.bobPhase) * 2);
  const y = Math.round(pk.y + bob);
  if (x < -24 || x > VIRTUAL_WIDTH + 24) return;

  // Subtle glow box
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x - 1, y - 1, 16, 14);

  if (pk.type === 'HEALTH') {
    px(ctx, x, y, 14, 12, '#f8fafc');
    px(ctx, x + 1, y + 1, 12, 10, '#e2e8f0');
    px(ctx, x + 5, y + 2, 4, 8, '#dc2626');
    px(ctx, x + 3, y + 4, 8, 4, '#dc2626');
  } else if (pk.type === 'GRENADE') {
    px(ctx, x + 1, y, 12, 12, '#365314');
    px(ctx, x + 3, y + 3, 8, 7, '#65a30d');
    px(ctx, x + 5, y + 1, 4, 2, '#facc15');
  } else if (pk.type === 'EXTRA_LIFE') {
    px(ctx, x, y, 14, 12, '#1e293b');
    px(ctx, x + 4, y + 2, 6, 8, '#f59e0b');
    px(ctx, x + 2, y + 4, 10, 4, '#fde047');
  } else {
    // Weapon crate
    const colorMap: Record<string, string> = {
      MACHINE_GUN: '#f59e0b',
      SHOTGUN: '#f97316',
      LASER: '#06b6d4',
      ROCKET: '#ef4444',
    };
    const labelMap: Record<string, string> = {
      MACHINE_GUN: 'M',
      SHOTGUN: 'S',
      LASER: 'L',
      ROCKET: 'R',
    };
    const accent = colorMap[pk.type] || '#f59e0b';
    px(ctx, x, y, 14, 12, '#18181b');
    px(ctx, x, y, 14, 2, accent);
    px(ctx, x, y + 10, 14, 2, accent);
    px(ctx, x, y, 2, 12, accent);
    px(ctx, x + 12, y, 2, 12, accent);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(labelMap[pk.type] || 'W', x + 7, y + 9);
  }
}

export function drawGrenade(ctx: CanvasRenderingContext2D, g: Grenade, camX: number): void {
  const x = Math.round(g.x - camX);
  const y = Math.round(g.y);
  const flash = g.timer < 0.3 && Math.floor(g.timer * 20) % 2 === 0;
  px(ctx, x - 3, y - 3, 6, 6, flash ? '#ef4444' : '#4d7c0f');
  px(ctx, x - 2, y - 2, 2, 2, '#bef264');
  px(ctx, x - 1, y - 4, 2, 1, '#facc15');
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: Player,
  camX: number,
  time: number
): void {
  if (p.dead) return;
  if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) return;

  const isP2 = p.id === 2;
  const suitMain = p.hurtFlash > 0 ? '#ffffff' : isP2 ? '#b45309' : '#2563eb';
  const suitDark = p.hurtFlash > 0 ? '#fca5a5' : isP2 ? '#78350f' : '#1e3a8a';
  const armor = isP2 ? '#fde047' : '#cbd5e1';
  const bandana = isP2 ? '#ef4444' : '#f59e0b';
  const skin = '#f1c27d';

  const cx = Math.round(p.x + p.w / 2 - camX);
  const bottom = Math.round(p.y + p.h);

  ctx.save();
  ctx.translate(cx, bottom);
  ctx.scale(p.facing, 1);

  if (p.crouching) {
    // Boots & crouched legs
    px(ctx, -6, -5, 12, 5, '#1f2937');
    px(ctx, -5, -9, 10, 5, suitDark);
    // Torso
    px(ctx, -5, -14, 10, 6, suitMain);
    px(ctx, -3, -13, 6, 4, armor);
    // Head
    px(ctx, -4, -20, 8, 6, skin);
    px(ctx, -5, -21, 9, 3, bandana);
    px(ctx, -8, -19, 3, 2, bandana);
    px(ctx, 1, -18, 2, 1, '#0f172a');
  } else {
    const running = p.onGround && Math.abs(p.vx) > 10;
    const stride = running ? Math.sin(p.runFrame * 14) : 0;

    // Animated legs
    if (!p.onGround) {
      // Jump tuck
      px(ctx, -5, -10, 4, 8, suitDark);
      px(ctx, 1, -12, 5, 6, suitMain);
      px(ctx, -6, -3, 5, 3, '#1f2937');
      px(ctx, 1, -7, 5, 3, '#1f2937');
    } else {
      const lOff = Math.round(stride * 4);
      const rOff = Math.round(-stride * 4);
      px(ctx, -3 + lOff, -10, 4, 7, suitDark);
      px(ctx, -3 + lOff, -3, 5, 3, '#1f2937');
      px(ctx, -1 + rOff, -10, 4, 7, suitMain);
      px(ctx, -1 + rOff, -3, 5, 3, '#111827');
    }

    // Torso + chest rig
    const bob = running ? Math.abs(Math.round(stride * 1.2)) : 0;
    px(ctx, -5, -20 - bob, 10, 10, suitMain);
    px(ctx, -4, -19 - bob, 8, 7, armor);
    px(ctx, -5, -12 - bob, 10, 2, '#1f2937'); // belt

    // Backpack
    px(ctx, -8, -19 - bob, 3, 8, suitDark);

    // Head + tactical visor/bandana
    px(ctx, -4, -27 - bob, 8, 7, skin);
    px(ctx, -5, -28 - bob, 9, 3, bandana);
    px(ctx, -9 - Math.round(Math.sin(time * 12)), -26 - bob, 4, 2, bandana);
    px(ctx, 1, -24 - bob, 2, 1, '#0f172a');
  }

  // Weapon oriented to aim angle
  const shoulderY = p.crouching ? -12 : -17;
  const localAimX = p.aimX * p.facing;
  const localAimY = p.aimY;
  const angle = Math.atan2(localAimY, localAimX);

  ctx.save();
  ctx.translate(1, shoulderY);
  ctx.rotate(angle);
  const gunColor =
    p.weapon === 'LASER'
      ? '#06b6d4'
      : p.weapon === 'ROCKET'
      ? '#4d7c0f'
      : p.weapon === 'SHOTGUN'
      ? '#92400e'
      : '#334155';
  const gunLen = p.weapon === 'PISTOL' ? 9 : p.weapon === 'ROCKET' ? 16 : 14;
  px(ctx, 0, -2, gunLen, p.weapon === 'ROCKET' ? 5 : 3, gunColor);
  px(ctx, 2, -1, gunLen - 3, 1, '#94a3b8');
  if (p.muzzleFlash > 0) {
    px(ctx, gunLen, -4, 6, 7, '#fef08a');
    px(ctx, gunLen + 1, -2, 7, 3, '#ffffff');
  }
  ctx.restore();

  ctx.restore();
}

export function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  camX: number,
  time: number
): void {
  if (e.dead) return;
  const cx = Math.round(e.x + e.w / 2 - camX);
  const bottom = Math.round(e.y + e.h);
  if (cx < -60 || cx > VIRTUAL_WIDTH + 60) return;

  const flash = e.flash > 0;
  ctx.save();
  ctx.translate(cx, bottom);
  ctx.scale(e.facing, 1);

  if (e.type === 'SOLDIER') {
    const stride = Math.round(Math.sin(e.animTimer * 10) * 3);
    px(ctx, -3 + stride, -9, 3, 9, flash ? '#fff' : '#3f1d1d');
    px(ctx, 0 - stride, -9, 3, 9, flash ? '#fff' : '#571f1f');
    px(ctx, -5, -19, 10, 10, flash ? '#fff' : '#991b1b');
    px(ctx, -4, -18, 8, 5, flash ? '#fff' : '#3f3f46');
    px(ctx, -4, -25, 8, 6, flash ? '#fff' : '#d6a57a');
    px(ctx, -5, -27, 10, 4, flash ? '#fff' : '#27272a');
    px(ctx, 2, -16, 11, 3, '#18181b');
  } else if (e.type === 'RUNNER') {
    const stride = Math.round(Math.sin(e.animTimer * 20) * 5);
    px(ctx, -3 + stride, -9, 3, 9, flash ? '#fff' : '#1f2937');
    px(ctx, 1 - stride, -9, 3, 9, flash ? '#fff' : '#374151');
    px(ctx, -5, -18, 10, 9, flash ? '#fff' : '#ea580c');
    px(ctx, -3, -24, 7, 6, flash ? '#fff' : '#fbbf24');
    px(ctx, -4, -26, 8, 3, flash ? '#fff' : '#18181b');
    px(ctx, 3, -15, 7, 2, '#f8fafc'); // blade
  } else if (e.type === 'HEAVY') {
    const stride = Math.round(Math.sin(e.animTimer * 6) * 2);
    px(ctx, -6 + stride, -10, 5, 10, flash ? '#fff' : '#1f2937');
    px(ctx, 1 - stride, -10, 5, 10, flash ? '#fff' : '#374151');
    px(ctx, -8, -24, 16, 14, flash ? '#fff' : '#475569');
    px(ctx, -6, -22, 12, 8, flash ? '#fff' : '#64748b');
    px(ctx, -5, -30, 10, 7, flash ? '#fff' : '#334155');
    px(ctx, 0, -28, 5, 2, '#ef4444'); // visor
    px(ctx, 4, -19, 13, 5, '#1e293b');
  } else if (e.type === 'DRONE') {
    const hover = Math.round(Math.sin(time * 9 + e.id) * 2);
    ctx.translate(0, hover);
    px(ctx, -10, -14, 20, 10, flash ? '#fff' : '#334155');
    px(ctx, -6, -16, 12, 4, flash ? '#fff' : '#475569');
    px(ctx, -2, -11, 5, 4, '#ef4444');
    // Rotors
    const rot = Math.floor(time * 24) % 2 === 0 ? 10 : 5;
    px(ctx, -rot, -19, rot * 2, 2, '#94a3b8');
    px(ctx, -1, -4, 3, 3, '#38bdf8');
  } else if (e.type === 'TURRET') {
    px(ctx, -9, -7, 18, 7, flash ? '#fff' : '#334155');
    px(ctx, -7, -16, 14, 9, flash ? '#fff' : '#475569');
    px(ctx, -3, -18, 6, 3, '#ef4444');
    px(ctx, 4, -14, 12, 4, '#18181b');
  } else if (e.type === 'ALIEN') {
    const hop = Math.round(Math.abs(Math.sin(e.animTimer * 12)) * 3);
    px(ctx, -6, -10 - hop, 4, 10, flash ? '#fff' : '#115e59');
    px(ctx, 2, -10 - hop, 4, 10, flash ? '#fff' : '#115e59');
    px(ctx, -8, -22 - hop, 16, 12, flash ? '#fff' : '#0f766e');
    px(ctx, -6, -26 - hop, 13, 6, flash ? '#fff' : '#14b8a6');
    px(ctx, 2, -24 - hop, 3, 2, '#fde047'); // eye
    px(ctx, 6, -18 - hop, 5, 2, '#a3e635'); // fang/claw
  }

  ctx.restore();

  // Tiny overhead HP bar for damaged non-trivial enemies
  if (e.hp < e.maxHp && e.maxHp >= 45) {
    const bw = Math.max(16, e.w);
    px(ctx, cx - bw / 2, e.y - 6, bw, 3, '#0f172a');
    px(ctx, cx - bw / 2, e.y - 6, Math.max(1, (e.hp / e.maxHp) * bw), 3, '#ef4444');
  }
}

export function drawBoss(
  ctx: CanvasRenderingContext2D,
  b: Boss,
  camX: number,
  time: number
): void {
  const x = Math.round(b.x - camX);
  const y = Math.round(b.y);
  const flash = b.flash > 0;

  if (b.type === 'IRON_VIPER') {
    // Giant Armored Gunship Helicopter
    const bladeW = Math.floor(time * 30) % 2 === 0 ? 116 : 64;
    px(ctx, x + b.w / 2 - bladeW / 2, y - 10, bladeW, 4, '#cbd5e1');
    px(ctx, x + b.w / 2 - 4, y - 10, 8, 12, '#334155');
    // Tail boom
    px(ctx, x + b.w - 8, y + 14, 34, 9, flash ? '#fff' : '#334155');
    px(ctx, x + b.w + 20, y + 4, 8, 22, flash ? '#fff' : '#475569');
    px(ctx, x + b.w + 24, y + 8, 4, Math.floor(time * 24) % 2 === 0 ? 20 : 10, '#e2e8f0');
    // Hull
    px(ctx, x, y + 6, b.w, 34, flash ? '#fff' : '#3f4d3c');
    px(ctx, x + 6, y + 2, b.w - 14, 10, flash ? '#fff' : '#52634e');
    // Cockpit glass
    px(ctx, x + 2, y + 12, 22, 14, b.phase >= 2 ? '#ef4444' : '#38bdf8');
    px(ctx, x + 5, y + 14, 8, 5, '#e0f2fe');
    // Rocket pod & rotary cannon
    px(ctx, x + 26, y + 32, 22, 10, '#1e293b');
    px(ctx, x + 22, y + 34, 8, 3, '#dc2626');
    px(ctx, x + 6, y + 38, 18, 5, '#18181b');
    // Skids
    px(ctx, x + 12, y + 44, 52, 4, '#475569');
    px(ctx, x + 20, y + 40, 4, 4, '#334155');
    px(ctx, x + 54, y + 40, 4, 4, '#334155');
  } else if (b.type === 'SANDSTORM_MK4') {
    // Heavy Siege Artillery Tank
    px(ctx, x, y + 22, b.w, 30, flash ? '#fff' : '#854d0e');
    px(ctx, x + 6, y + 18, b.w - 12, 8, flash ? '#fff' : '#a16207');
    // Turret dome
    px(ctx, x + 16, y + 2, b.w - 28, 18, flash ? '#fff' : '#713f12');
    px(ctx, x + 22, y + 5, 14, 6, b.phase >= 2 ? '#ef4444' : '#f59e0b');
    // Main siege barrel
    px(ctx, x - 24, y + 8, 44, 8, '#292524');
    px(ctx, x - 28, y + 6, 8, 12, '#44403c');
    // Mortar vent
    px(ctx, x + b.w - 30, y - 6, 12, 10, '#44403c');
    // Treads
    px(ctx, x - 4, y + 46, b.w + 8, 16, '#1c1917');
    for (let i = 0; i < 6; i++) {
      const wheel = (i * 15 + Math.round(time * 22)) % 80;
      px(ctx, x + 2 + wheel, y + 50, 9, 9, '#57534e');
    }
    px(ctx, x + 8, y + 32, 18, 6, '#dc2626');
  } else if (b.type === 'FOUNDRY_WARDEN') {
    // Giant Industrial Mech
    const stomp = Math.round(Math.sin(time * 5) * 2);
    // Legs
    px(ctx, x + 10, y + 56, 20, 26, '#334155');
    px(ctx, x + b.w - 30, y + 56, 20, 26, '#334155');
    px(ctx, x + 6, y + 76, 28, 8, '#1e293b');
    px(ctx, x + b.w - 34, y + 76, 28, 8, '#1e293b');
    // Chassis
    px(ctx, x + 4, y + 12 + stomp, b.w - 8, 46, flash ? '#fff' : '#475569');
    px(ctx, x + 12, y + 16 + stomp, b.w - 24, 34, flash ? '#fff' : '#d97706');
    // Furnace core
    px(ctx, x + 24, y + 26 + stomp, 26, 18, '#0f172a');
    px(ctx, x + 28, y + 30 + stomp, 18, 10, b.phase >= 2 ? '#ef4444' : '#fde047');
    // Head / sensor
    px(ctx, x + 22, y - 4 + stomp, 30, 18, flash ? '#fff' : '#334155');
    px(ctx, x + 18, y + 2 + stomp, 24, 5, '#ef4444');
    // Shoulder missile pod & arm cannon
    px(ctx, x + b.w - 18, y - 2 + stomp, 20, 18, '#1e293b');
    px(ctx, x - 20, y + 34 + stomp, 30, 12, '#1e293b');
    px(ctx, x - 24, y + 36 + stomp, 8, 8, '#f97316');
  } else if (b.type === 'XENO_LEVIATHAN') {
    // Biomechanical Hive Mother
    const pulse = Math.round(Math.sin(time * 6) * 3);
    px(ctx, x + 8, y + 10, b.w - 16, b.h - 20, flash ? '#fff' : '#134e4a');
    px(ctx, x, y + 22, b.w, b.h - 40, flash ? '#fff' : '#0f766e');
    // Carapace ribs
    for (let i = 0; i < 4; i++) {
      px(ctx, x + 10 + i * 16, y + 6, 8, b.h - 14, '#115e59');
    }
    // Glowing weak core
    px(ctx, x + 16, y + 26 + pulse / 2, 26, 26, '#042f2e');
    px(ctx, x + 20, y + 30 + pulse / 2, 18, 18, b.phase >= 2 ? '#f43f5e' : '#34d399');
    px(ctx, x + 24, y + 34 + pulse / 2, 10, 10, '#fef08a');
    // Orbiting eyes / spore sacs
    px(ctx, x + 6, y + 14, 10, 8, '#fde047');
    px(ctx, x + 6, y + b.h - 22, 10, 8, '#a3e635');
    // Whipping tendrils
    for (let i = 0; i < 3; i++) {
      const ty = y + 20 + i * 20;
      const wave = Math.round(Math.sin(time * 8 + i * 2) * 8);
      px(ctx, x - 18, ty + wave, 22, 6, '#0d9488');
      px(ctx, x - 24, ty + wave + 2, 8, 4, '#5eead4');
    }
  } else {
    // OVERLORD CORE - Final Citadel Dreadnought
    px(ctx, x, y, b.w, b.h, flash ? '#fff' : '#27272a');
    px(ctx, x + 6, y + 6, b.w - 12, b.h - 12, flash ? '#fff' : '#18181b');
    // Armor ribs
    px(ctx, x, y, b.w, 8, '#52525b');
    px(ctx, x, y + b.h - 8, b.w, 8, '#52525b');
    px(ctx, x - 4, y + 16, 10, b.h - 32, '#3f3f46');

    // Central plasma reactor
    const coreColor = b.phase === 3 ? '#f43f5e' : b.phase === 2 ? '#f97316' : '#ef4444';
    const pulse = Math.round(Math.sin(time * 10) * 3);
    px(ctx, x + 18, y + 38, 42, 42, '#09090b');
    px(ctx, x + 22 - pulse / 2, y + 42 - pulse / 2, 34 + pulse, 34 + pulse, coreColor);
    px(ctx, x + 30, y + 50, 18, 18, '#fef08a');

    // Outer destructible twin turrets
    for (const t of b.turrets) {
      const tx = Math.round(x + t.offsetX);
      const ty = Math.round(y + t.offsetY);
      if (t.destroyed) {
        px(ctx, tx, ty, t.w, t.h, '#1c1917');
        px(ctx, tx + 4, ty + 4, 8, 4, '#ef444466');
      } else {
        px(ctx, tx, ty, t.w, t.h, t.flash > 0 ? '#ffffff' : '#52525b');
        px(ctx, tx - 14, ty + 6, 18, 6, '#18181b');
        px(ctx, tx + 4, ty + 4, 6, 4, '#ef4444');
      }
    }
  }

  // Sweeping laser beam (Foundry Warden & Overlord Core)
  if (b.beamActive) {
    const startX = x + 18;
    const startY = b.type === 'OVERLORD_CORE' ? y + 58 : y + 38;
    ctx.save();
    ctx.translate(startX, startY);
    ctx.rotate(b.beamAngle);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.fillRect(-380, -8, 380, 16);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.fillRect(-380, -3, 380, 6);
    ctx.restore();
  }
}
