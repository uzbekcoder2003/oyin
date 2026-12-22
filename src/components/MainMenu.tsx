import { Award, HelpCircle, Map, Play, Settings, User, Users } from 'lucide-react';
import { LANGUAGE_LABELS, type Language, type Translations } from '../game/i18n';
import type { SavedProgress } from '../game/types';

interface MainMenuProps {
  coop: boolean;
  language: Language;
  t: Translations;
  progress: SavedProgress;
  onChangeLanguage: (lang: Language) => void;
  onToggleCoop: (coop: boolean) => void;
  onPlay: () => void;
  onOpenLevelSelect: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onOpenCredits: () => void;
}

const LANGS: Language[] = ['uz', 'ru', 'en'];

export function MainMenu({
  coop,
  language,
  t,
  progress,
  onChangeLanguage,
  onToggleCoop,
  onPlay,
  onOpenLevelSelect,
  onOpenSettings,
  onOpenHowToPlay,
  onOpenCredits,
}: MainMenuProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between bg-gradient-to-t from-black/90 via-black/55 to-black/70 p-6 sm:p-10">
      {/* Top quiet meta line & language switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-hud text-stone-300">
        <div className="flex items-center gap-3">
          <span>{t.highScore} {progress.highScore.toString().padStart(7, '0')}</span>
          <span className="hidden md:inline text-stone-500">·</span>
          <span className="hidden md:inline">
            {t.stagesCleared} {progress.completedLevels.length}/5 · {t.totalKills} {progress.totalKills}
          </span>
        </div>

        {/* Language segmented control */}
        <div
          className="flex items-center gap-0.5 p-0.5 bg-zinc-950/90 border border-stone-700"
          role="group"
          aria-label={t.language}
        >
          {LANGS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLanguage(code)}
              className={`px-2.5 py-1 text-[11px] font-hud tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                language === code
                  ? 'bg-amber-500 text-zinc-950 font-bold'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {LANGUAGE_LABELS[code]}
            </button>
          ))}
        </div>
      </div>

      {/* Center hero logo & actions */}
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto w-full">
        {/* Custom SVG Tactical Crosshair Emblem */}
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          className="mb-3 text-amber-400"
          aria-hidden="true"
        >
          <path d="M24 4V12M24 36V44M4 24H12M36 24H44" stroke="currentColor" strokeWidth="3" />
          <circle cx="24" cy="24" r="11" stroke="currentColor" strokeWidth="2.5" />
          <rect x="21" y="21" width="6" height="6" fill="#dc2626" />
        </svg>

        <h1 className="font-arcade font-extrabold tracking-[0.08em] text-white leading-none text-5xl sm:text-7xl drop-shadow-[0_4px_0_rgba(0,0,0,0.85)]">
          OPERATION:
        </h1>
        <h2 className="font-arcade font-extrabold tracking-[0.12em] text-amber-400 leading-none text-4xl sm:text-6xl mt-1 drop-shadow-[0_4px_0_rgba(0,0,0,0.85)]">
          LAST STRIKE
        </h2>

        <p className="font-hud text-xs sm:text-sm text-stone-300 tracking-wide mt-4">
          {t.tagline}
        </p>

        {/* 1P / 2P segmented mode selector */}
        <div className="flex items-center gap-1 p-1 bg-zinc-950/85 border border-stone-700 mt-6">
          <button
            type="button"
            onClick={() => onToggleCoop(false)}
            className={`flex items-center gap-2 px-4 py-1.5 font-hud text-xs tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
              !coop ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-stone-300 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            {t.onePlayer}
          </button>
          <button
            type="button"
            onClick={() => onToggleCoop(true)}
            className={`flex items-center gap-2 px-4 py-1.5 font-hud text-xs tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
              coop ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-stone-300 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            {t.twoPlayers}
          </button>
        </div>

        {/* Primary Play button */}
        <button
          type="button"
          onClick={onPlay}
          className="mt-5 w-full max-w-xs flex items-center justify-center gap-2.5 bg-amber-500 hover:bg-amber-400 active:translate-y-0.5 text-zinc-950 font-arcade font-extrabold text-2xl tracking-[0.14em] py-3.5 px-8 border-b-4 border-amber-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Play className="w-5 h-5 fill-current" />
          {t.playGame}
        </button>

        {/* Secondary Menu Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 w-full max-w-2xl">
          <button
            type="button"
            onClick={onOpenLevelSelect}
            className="flex items-center justify-center gap-1.5 bg-zinc-900/90 hover:bg-zinc-800 border border-stone-700 text-stone-100 font-arcade font-bold text-base tracking-wider py-2.5 px-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Map className="w-4 h-4 text-amber-400 shrink-0" />
            {t.levelSelect}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-1.5 bg-zinc-900/90 hover:bg-zinc-800 border border-stone-700 text-stone-100 font-arcade font-bold text-base tracking-wider py-2.5 px-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-amber-400 shrink-0" />
            {t.settings}
          </button>
          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="flex items-center justify-center gap-1.5 bg-zinc-900/90 hover:bg-zinc-800 border border-stone-700 text-stone-100 font-arcade font-bold text-base tracking-wider py-2.5 px-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
            {t.howToPlay}
          </button>
          <button
            type="button"
            onClick={onOpenCredits}
            className="flex items-center justify-center gap-1.5 bg-zinc-900/90 hover:bg-zinc-800 border border-stone-700 text-stone-100 font-arcade font-bold text-base tracking-wider py-2.5 px-3 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            {t.credits}
          </button>
        </div>
      </div>

      {/* Bottom control reminder */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] font-hud text-stone-400 text-center">
        <span>{t.controlsHintP1}</span>
        <span>{t.controlsHintP2}</span>
      </div>
    </div>
  );
}
