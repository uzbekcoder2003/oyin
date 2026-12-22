import { CheckCircle2, Lock, RotateCcw, Trophy, X } from 'lucide-react';
import { WEAPON_ORDER, WEAPONS } from '../game/constants';
import { LANGUAGE_FULL_NAMES, type Language, type Translations } from '../game/i18n';
import { LEVELS } from '../game/levels';
import type { Difficulty, GameSettings, HudSnapshot, SavedProgress } from '../game/types';

const LANGS: Language[] = ['uz', 'ru', 'en'];

function ModalFrame({
  title,
  closeAria,
  onClose,
  children,
}: {
  title: string;
  closeAria?: string;
  onClose?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-zinc-950 border border-stone-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-800 bg-zinc-900">
          <h2 className="font-arcade text-2xl font-extrabold tracking-widest text-amber-400">
            {title}
          </h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={closeAria || 'Close'}
              className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export function LevelSelectModal({
  progress,
  t,
  onSelectLevel,
  onClose,
}: {
  progress: SavedProgress;
  t: Translations;
  onSelectLevel: (idx: number) => void;
  onClose: () => void;
}) {
  return (
    <ModalFrame title={t.levelSelect} closeAria={t.closeAria} onClose={onClose}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LEVELS.map((lvl, idx) => {
          const unlocked = lvl.id <= progress.unlockedLevel;
          const cleared = progress.completedLevels.includes(lvl.id);
          const best = progress.bestScores[lvl.id] || 0;
          const lt = t.levels[lvl.id];

          const accentMap: Record<string, string> = {
            JUNGLE: 'from-emerald-950/70',
            DESERT: 'from-amber-950/70',
            FACTORY: 'from-orange-950/70',
            ALIEN: 'from-cyan-950/70',
            BASE: 'from-red-950/70',
          };

          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel(idx)}
              className={`text-left p-4 border transition-colors bg-gradient-to-br ${accentMap[lvl.biome]} to-zinc-950 ${
                unlocked
                  ? 'border-stone-700 hover:border-amber-400 cursor-pointer'
                  : 'border-stone-800/70 opacity-55 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-hud mb-1">
                <span className="text-amber-400">{lt ? lt.code : lvl.code}</span>
                {!unlocked ? (
                  <span className="flex items-center gap-1 text-stone-400">
                    <Lock className="w-3 h-3" /> {t.locked}
                  </span>
                ) : cleared ? (
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {t.cleared}
                  </span>
                ) : (
                  <span className="text-stone-300">{t.ready}</span>
                )}
              </div>
              <div className="font-arcade text-xl font-bold text-white tracking-wide">
                {lt ? lt.name : lvl.name}
              </div>
              <div className="text-xs text-stone-400 mt-1">
                {lt ? lt.subtitle : lvl.subtitle}
              </div>
              <div className="flex items-center justify-between text-[10px] font-hud text-stone-400 mt-3 pt-2 border-t border-stone-800">
                <span>
                  {t.boss}: {lvl.bossName}
                </span>
                <span>
                  {t.best} {best.toLocaleString()}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </ModalFrame>
  );
}

export function SettingsModal({
  settings,
  t,
  onChange,
  onResetProgress,
  onClose,
}: {
  settings: GameSettings;
  t: Translations;
  onChange: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}) {
  const diffs: Difficulty[] = ['RECRUIT', 'VETERAN', 'COMMANDO'];

  return (
    <ModalFrame title={t.settings} closeAria={t.closeAria} onClose={onClose}>
      <div className="flex flex-col gap-5 font-hud text-xs text-stone-200">
        {/* Language */}
        <div>
          <label className="block text-stone-400 uppercase tracking-wider mb-2">
            {t.language}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChange({ ...settings, language: code })}
                className={`py-2 px-3 border transition-colors cursor-pointer ${
                  settings.language === code
                    ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold'
                    : 'bg-zinc-900 border-stone-700 text-stone-300 hover:border-stone-500'
                }`}
              >
                {LANGUAGE_FULL_NAMES[code]}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-stone-400 uppercase tracking-wider mb-2">
            {t.difficulty}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {diffs.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChange({ ...settings, difficulty: d })}
                className={`py-2 px-3 border transition-colors cursor-pointer ${
                  settings.difficulty === d
                    ? 'bg-amber-500 text-zinc-950 border-amber-400 font-bold'
                    : 'bg-zinc-900 border-stone-700 text-stone-300 hover:border-stone-500'
                }`}
              >
                {t.difficulties[d].toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Volumes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-2">
            <span className="flex justify-between text-stone-400 uppercase">
              <span>{t.musicVolume}</span>
              <span className="text-stone-100">{Math.round(settings.musicVolume * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onChange({ ...settings, musicVolume: Number(e.target.value) })
              }
              className="accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="flex justify-between text-stone-400 uppercase">
              <span>{t.sfxVolume}</span>
              <span className="text-stone-100">{Math.round(settings.sfxVolume * 100)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onChange({ ...settings, sfxVolume: Number(e.target.value) })
              }
              className="accent-amber-500 cursor-pointer"
            />
          </label>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-800">
          <button
            type="button"
            onClick={() => onChange({ ...settings, muted: !settings.muted })}
            className="flex items-center justify-between px-3 py-2.5 bg-zinc-900 border border-stone-700 hover:border-stone-500 cursor-pointer"
          >
            <span>{t.audioMuted}</span>
            <span className={settings.muted ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
              {settings.muted ? t.on : t.off}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...settings, screenShake: !settings.screenShake })}
            className="flex items-center justify-between px-3 py-2.5 bg-zinc-900 border border-stone-700 hover:border-stone-500 cursor-pointer"
          >
            <span>{t.screenShake}</span>
            <span className={settings.screenShake ? 'text-emerald-400 font-bold' : 'text-stone-400'}>
              {settings.screenShake ? t.on : t.off}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...settings, scanlines: !settings.scanlines })}
            className="flex items-center justify-between px-3 py-2.5 bg-zinc-900 border border-stone-700 hover:border-stone-500 cursor-pointer"
          >
            <span>{t.crtScanlines}</span>
            <span className={settings.scanlines ? 'text-emerald-400 font-bold' : 'text-stone-400'}>
              {settings.scanlines ? t.on : t.off}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const order: Array<GameSettings['touchControls']> = ['AUTO', 'ON', 'OFF'];
              const next = order[(order.indexOf(settings.touchControls) + 1) % order.length];
              onChange({ ...settings, touchControls: next });
            }}
            className="flex items-center justify-between px-3 py-2.5 bg-zinc-900 border border-stone-700 hover:border-stone-500 cursor-pointer"
          >
            <span>{t.touchPad}</span>
            <span className="text-amber-400 font-bold">
              {t.touchModes[settings.touchControls]}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-stone-800">
          <button
            type="button"
            onClick={onResetProgress}
            className="flex items-center gap-1.5 text-red-400 hover:text-red-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.resetProgress}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-5 py-2 cursor-pointer"
          >
            {t.done}
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

export function HowToPlayModal({ t, onClose }: { t: Translations; onClose: () => void }) {
  return (
    <ModalFrame title={t.howToPlay} closeAria={t.closeAria} onClose={onClose}>
      <div className="flex flex-col gap-5 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-zinc-900 border border-stone-800 p-4">
            <h3 className="font-arcade text-lg font-bold text-sky-400 tracking-wider mb-2">
              {t.p1ControlsTitle}
            </h3>
            <div className="flex flex-col gap-1.5 font-hud text-xs text-stone-300">
              <div className="flex justify-between gap-2"><span>{t.moveLR}</span><span className="text-white text-right">{t.p1MoveVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.aimUp}</span><span className="text-white text-right">{t.p1AimVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.crouchDrop}</span><span className="text-white text-right">{t.p1CrouchVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.jump}</span><span className="text-white text-right">{t.p1JumpVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.shoot}</span><span className="text-white text-right">{t.p1ShootVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.throwGrenade}</span><span className="text-white text-right">{t.p1GrenadeVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.pauseMute}</span><span className="text-white text-right">{t.p1PauseVal}</span></div>
            </div>
          </div>

          <div className="bg-zinc-900 border border-stone-800 p-4">
            <h3 className="font-arcade text-lg font-bold text-amber-400 tracking-wider mb-2">
              {t.p2ControlsTitle}
            </h3>
            <div className="flex flex-col gap-1.5 font-hud text-xs text-stone-300">
              <div className="flex justify-between gap-2"><span>{t.moveLR}</span><span className="text-white text-right">← / →</span></div>
              <div className="flex justify-between gap-2"><span>{t.aimUp}</span><span className="text-white text-right">↑</span></div>
              <div className="flex justify-between gap-2"><span>{t.crouchDrop}</span><span className="text-white text-right">↓ (+ Jump)</span></div>
              <div className="flex justify-between gap-2"><span>{t.jump}</span><span className="text-white text-right">{t.p2JumpVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.shoot}</span><span className="text-white text-right">{t.p2ShootVal}</span></div>
              <div className="flex justify-between gap-2"><span>{t.throwGrenade}</span><span className="text-white text-right">{t.p2GrenadeVal}</span></div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-arcade text-lg font-bold text-stone-100 tracking-wider mb-2">
            {t.arsenalTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-hud text-xs">
            {WEAPON_ORDER.map((wid) => {
              const w = WEAPONS[wid];
              const wt = t.weapons[wid];
              return (
                <div key={wid} className="flex items-start justify-between gap-2 bg-zinc-900/70 border border-stone-800 p-2.5">
                  <div>
                    <div className="font-bold" style={{ color: w.color }}>
                      {wt.name}
                    </div>
                    <div className="text-stone-400 text-[11px]">{wt.description}</div>
                  </div>
                </div>
              );
            })}
            <div className="bg-zinc-900/70 border border-stone-800 p-2.5">
              <div className="font-bold text-lime-300">{t.grenadeName}</div>
              <div className="text-stone-400 text-[11px]">{t.grenadeDesc}</div>
            </div>
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}

export function CreditsModal({ t, onClose }: { t: Translations; onClose: () => void }) {
  return (
    <ModalFrame title={t.credits} closeAria={t.closeAria} onClose={onClose}>
      <div className="flex flex-col items-center text-center gap-4 py-4">
        <div className="font-arcade text-3xl font-extrabold text-white tracking-widest">
          OPERATION: LAST STRIKE
        </div>
        <p className="text-stone-300 max-w-md">{t.creditsDesc}</p>
        <div className="w-full max-w-sm border-t border-stone-800 pt-4 flex flex-col gap-2 font-hud text-xs text-stone-400">
          <div className="flex justify-between gap-2"><span>{t.creditDesignLabel}</span><span className="text-stone-100">{t.creditDesignVal}</span></div>
          <div className="flex justify-between gap-2"><span>{t.creditArtLabel}</span><span className="text-stone-100">{t.creditArtVal}</span></div>
          <div className="flex justify-between gap-2"><span>{t.creditAudioLabel}</span><span className="text-stone-100">{t.creditAudioVal}</span></div>
          <div className="flex justify-between gap-2"><span>{t.creditScopeLabel}</span><span className="text-stone-100">{t.creditScopeVal}</span></div>
        </div>
      </div>
    </ModalFrame>
  );
}

export function PauseModal({
  t,
  onResume,
  onRestart,
  onSettings,
  onMenu,
}: {
  t: Translations;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMenu: () => void;
}) {
  return (
    <ModalFrame title={t.paused}>
      <div className="flex flex-col gap-2.5 max-w-xs mx-auto py-2">
        <button
          type="button"
          onClick={onResume}
          className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-arcade font-extrabold text-xl tracking-wider py-3 cursor-pointer"
        >
          {t.resume}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="bg-zinc-900 hover:bg-zinc-800 border border-stone-700 text-stone-100 font-arcade font-bold text-lg tracking-wider py-2.5 cursor-pointer"
        >
          {t.restartLevel}
        </button>
        <button
          type="button"
          onClick={onSettings}
          className="bg-zinc-900 hover:bg-zinc-800 border border-stone-700 text-stone-100 font-arcade font-bold text-lg tracking-wider py-2.5 cursor-pointer"
        >
          {t.settings}
        </button>
        <button
          type="button"
          onClick={onMenu}
          className="bg-zinc-900 hover:bg-zinc-800 border border-stone-700 text-stone-300 font-arcade font-bold text-lg tracking-wider py-2.5 cursor-pointer"
        >
          {t.quitToMenu}
        </button>
      </div>
    </ModalFrame>
  );
}

export function EndStateModal({
  hud,
  t,
  onNext,
  onRestart,
  onMenu,
}: {
  hud: HudSnapshot;
  t: Translations;
  onNext: () => void;
  onRestart: () => void;
  onMenu: () => void;
}) {
  const isVictory = hud.screen === 'VICTORY';
  const isClear = hud.screen === 'LEVEL_CLEAR';
  const title = isVictory
    ? t.missionComplete
    : isClear
    ? t.stageCleared(hud.levelCode)
    : t.gameOver;

  const mins = Math.floor(hud.elapsedTime / 60);
  const secs = Math.floor(hud.elapsedTime % 60);
  const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <ModalFrame title={title}>
      <div className="flex flex-col items-center text-center gap-5 py-2">
        {(isVictory || isClear) && (
          <Trophy className="w-12 h-12 text-amber-400" />
        )}
        <p className="text-stone-300 text-base">
          {isVictory
            ? t.victoryDesc
            : isClear
            ? t.clearDesc(hud.levelName)
            : t.gameOverDesc(hud.levelName)}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full font-hud text-xs bg-zinc-900 border border-stone-800 p-4">
          <div>
            <div className="text-stone-400">{t.score}</div>
            <div className="text-lg font-bold text-white">{hud.score.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-stone-400">{t.highScore}</div>
            <div className="text-lg font-bold text-amber-400">{hud.highScore.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-stone-400">{t.kills}</div>
            <div className="text-lg font-bold text-white">{hud.kills}</div>
          </div>
          <div>
            <div className="text-stone-400">{t.time}</div>
            <div className="text-lg font-bold text-white">{timeStr}</div>
          </div>
        </div>

        {hud.levelClearBonus > 0 && (isClear || isVictory) && (
          <div className="font-hud text-xs text-emerald-400">
            {t.clearBonus(hud.levelClearBonus)}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-2">
          {isClear && (
            <button
              type="button"
              onClick={onNext}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-arcade font-extrabold text-xl tracking-wider px-8 py-3 cursor-pointer"
            >
              {t.nextLevel}
            </button>
          )}
          <button
            type="button"
            onClick={onRestart}
            className={`${
              isClear
                ? 'bg-zinc-900 hover:bg-zinc-800 border border-stone-700 text-stone-100'
                : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
            } font-arcade font-extrabold text-xl tracking-wider px-7 py-3 cursor-pointer`}
          >
            {isVictory ? t.playAgain : t.restartLevel}
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="bg-zinc-900 hover:bg-zinc-800 border border-stone-700 text-stone-300 font-arcade font-bold text-xl tracking-wider px-6 py-3 cursor-pointer"
          >
            {t.mainMenu}
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
