import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bomb, Crosshair } from 'lucide-react';
import type { Translations } from '../game/i18n';
import type { InputState } from '../game/types';

interface MobileControlsProps {
  visible: boolean;
  t: Translations;
  onInput: (partial: Partial<InputState>) => void;
}

export function MobileControls({ visible, t, onInput }: MobileControlsProps) {
  if (!visible) return null;

  const bind = (key: keyof InputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onInput({ [key]: true });
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      onInput({ [key]: false });
    },
    onPointerCancel: () => {
      onInput({ [key]: false });
    },
    onPointerLeave: () => {
      onInput({ [key]: false });
    },
  });

  const btnClass =
    'w-12 h-12 flex items-center justify-center bg-zinc-900/70 active:bg-amber-500/80 border border-stone-600/70 text-stone-100 rounded-sm touch-none select-none';

  return (
    <div className="fixed inset-x-0 bottom-3 z-20 flex items-end justify-between px-4 pointer-events-none">
      {/* Directional pad */}
      <div className="pointer-events-auto grid grid-cols-3 gap-1.5">
        <div />
        <button type="button" aria-label={t.mobileAimUp} className={btnClass} {...bind('up')}>
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button type="button" aria-label={t.mobileLeft} className={btnClass} {...bind('left')}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button type="button" aria-label={t.mobileDown} className={btnClass} {...bind('down')}>
          <ArrowDown className="w-5 h-5" />
        </button>
        <button type="button" aria-label={t.mobileRight} className={btnClass} {...bind('right')}>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

      {/* Action buttons */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        <button
          type="button"
          aria-label={t.mobileGrenade}
          className="w-13 h-13 flex items-center justify-center bg-lime-900/75 active:bg-lime-500 border border-lime-500/80 text-lime-100 rounded-full touch-none select-none"
          {...bind('grenadePressed')}
        >
          <Bomb className="w-5 h-5" />
        </button>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            aria-label={t.jump}
            className="w-14 h-14 flex items-center justify-center bg-sky-900/75 active:bg-sky-500 border border-sky-400/80 text-white font-hud text-xs font-bold rounded-full touch-none select-none"
            {...bind('jump')}
          >
            {t.mobileJump}
          </button>
          <button
            type="button"
            aria-label={t.mobileShoot}
            className="w-16 h-16 flex items-center justify-center bg-amber-600/85 active:bg-amber-400 border border-amber-300/90 text-zinc-950 rounded-full touch-none select-none"
            {...bind('shoot')}
          >
            <Crosshair className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
