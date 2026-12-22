import { Pause, Volume2, VolumeX } from 'lucide-react';
import type { Translations } from '../game/i18n';
import type { HudSnapshot, PlayerHudSnapshot } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  t: Translations;
  onPause: () => void;
  onToggleMute: () => void;
}

function PlayerPanel({
  p,
  t,
  align,
}: {
  p: PlayerHudSnapshot;
  t: Translations;
  align: 'left' | 'right';
}) {
  const hpPct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
  const barColor =
    hpPct > 55 ? 'bg-emerald-500' : hpPct > 28 ? 'bg-amber-500' : 'bg-red-500';
  const hpLabel = p.dead
    ? p.respawning
      ? t.respawn
      : t.down
    : `${p.hp}/${p.maxHp}`;

  return (
    <div
      className={`flex flex-col gap-1 min-w-[160px] sm:min-w-[205px] ${
        align === 'right' ? 'items-end text-right' : 'items-start text-left'
      }`}
    >
      <div className="flex items-center gap-2 text-[11px] font-hud uppercase tracking-wider text-stone-200">
        <span className={p.id === 1 ? 'text-sky-400 font-bold' : 'text-amber-400 font-bold'}>
          P{p.id}
        </span>
        <span className="text-stone-500">·</span>
        <span>{hpLabel}</span>
        <span className="text-stone-500">·</span>
        <span className="text-amber-300">
          ×{Math.max(0, p.lives)} {t.lives}
        </span>
      </div>

      {/* Health bar */}
      <div className="w-full h-2.5 bg-zinc-950/85 border border-stone-700/80 overflow-hidden">
        <div
          className={`h-full transition-all duration-100 ${barColor}`}
          style={{ width: `${hpPct}%` }}
        />
      </div>

      {/* Weapon / Ammo / Grenades */}
      <div className="flex items-center gap-2 text-[11px] font-hud text-stone-300">
        <span className="text-stone-100 font-bold">{p.weaponName}</span>
        <span className="text-stone-500">/</span>
        <span className="text-amber-300">{p.ammo < 0 ? t.inf : p.ammo}</span>
        <span className="text-stone-500">·</span>
        <span className="text-lime-300">
          {t.grn} {p.grenades}
        </span>
      </div>
    </div>
  );
}

export function HudOverlay({ hud, t, onPause, onToggleMute }: HudOverlayProps) {
  const bossPct = hud.boss
    ? Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100))
    : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top arcade bar */}
      <div className="flex items-start justify-between gap-3 bg-gradient-to-b from-black/80 via-black/45 to-transparent -m-2.5 sm:-m-4 p-2.5 sm:p-4 pb-6">
        <PlayerPanel p={hud.p1} t={t} align="left" />

        {/* Center score & stage info */}
        <div className="hidden md:flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-[11px] font-hud tracking-widest text-amber-400">
            <span>{hud.levelCode}</span>
            <span className="text-stone-500">·</span>
            <span className="text-stone-200 uppercase">{hud.levelName}</span>
          </div>
          <div className="text-2xl font-hud font-bold tracking-wider text-white leading-tight">
            {hud.score.toString().padStart(7, '0')}
          </div>
          <div className="flex items-center gap-2 text-[10px] font-hud text-stone-400">
            <span>
              {t.kills} {hud.kills}
            </span>
            <span className="text-stone-600">·</span>
            <span>
              {t.best} {hud.highScore.toString().padStart(7, '0')}
            </span>
          </div>
          <div className="w-36 h-1 bg-zinc-800 mt-1 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-150"
              style={{ width: `${Math.round(hud.progress * 100)}%` }}
            />
          </div>
        </div>

        {/* Right zone: P2 (if co-op) or controls */}
        <div className="flex items-start gap-2.5">
          {hud.p2 ? (
            <PlayerPanel p={hud.p2} t={t} align="right" />
          ) : (
            <div className="flex md:hidden flex-col items-end text-right font-hud text-[11px] text-stone-200">
              <span className="text-amber-400 font-bold">{hud.levelCode}</span>
              <span className="text-base font-bold text-white">
                {hud.score.toString().padStart(6, '0')}
              </span>
              <span className="text-stone-400">
                {t.kills} {hud.kills}
              </span>
            </div>
          )}

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? t.unmuteAria : t.muteAria}
              className="w-9 h-9 flex items-center justify-center bg-zinc-900/85 hover:bg-zinc-800 border border-stone-700 text-stone-200 transition-colors cursor-pointer"
            >
              {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label={t.pauseAria}
              className="w-9 h-9 flex items-center justify-center bg-zinc-900/85 hover:bg-zinc-800 border border-stone-700 text-stone-200 transition-colors cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Boss Warning Banner */}
      {hud.boss && hud.boss.warning && (
        <div className="self-center flex flex-col items-center bg-red-950/90 border-y-2 border-red-500 px-8 py-2.5 animate-pulse">
          <span className="font-arcade text-2xl sm:text-3xl font-extrabold tracking-[0.2em] text-red-100">
            {t.warning}: {hud.boss.name}
          </span>
          <span className="font-hud text-xs text-red-300 tracking-widest uppercase">
            {hud.boss.title}
          </span>
        </div>
      )}

      {/* Boss Health Bar */}
      {hud.boss && hud.boss.active && !hud.boss.defeated && (
        <div className="self-center w-full max-w-xl bg-black/75 border border-stone-700/90 px-4 py-2.5">
          <div className="flex items-baseline justify-between gap-2 mb-1">
            <div className="flex items-baseline gap-2">
              <span className="font-arcade text-lg font-bold tracking-wider text-red-400">
                {hud.boss.name}
              </span>
              <span className="font-hud text-[11px] text-stone-400 uppercase">
                {t.phase} {hud.boss.phase}/3
              </span>
            </div>
            <span className="font-hud text-xs text-stone-200">
              {hud.boss.hp} / {hud.boss.maxHp}
            </span>
          </div>
          <div className="w-full h-3 bg-zinc-950 border border-red-900/70 overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                hud.boss.phase === 3
                  ? 'bg-rose-500'
                  : hud.boss.phase === 2
                  ? 'bg-orange-500'
                  : 'bg-red-600'
              }`}
              style={{ width: `${bossPct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
