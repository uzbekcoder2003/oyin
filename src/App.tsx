import { useEffect, useRef, useState } from 'react';
import { HudOverlay } from './components/HudOverlay';
import { MainMenu } from './components/MainMenu';
import { MobileControls } from './components/MobileControls';
import {
  CreditsModal,
  EndStateModal,
  HowToPlayModal,
  LevelSelectModal,
  PauseModal,
  SettingsModal,
} from './components/Modals';
import { sound } from './game/audio';
import { GameEngine } from './game/engine';
import { getTranslations, type Language } from './game/i18n';
import {
  loadProgress,
  loadSettings,
  resetProgress,
  saveSettings,
} from './game/storage';
import type { GameSettings, HudSnapshot, SavedProgress } from './game/types';

type ActiveModal = 'NONE' | 'LEVEL_SELECT' | 'SETTINGS' | 'HOW_TO_PLAY' | 'CREDITS';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [coop, setCoop] = useState(false);
  const [modal, setModal] = useState<ActiveModal>('NONE');
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const t = getTranslations(settings.language);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768
      );
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new GameEngine(canvasRef.current, loadSettings(), (nextHud) => {
      setHud(nextHud);
      if (nextHud.screen === 'LEVEL_CLEAR' || nextHud.screen === 'VICTORY' || nextHud.screen === 'GAME_OVER') {
        setProgress(loadProgress());
      }
    });
    engineRef.current = engine;

    const unlock = () => {
      engine.unlockAudioAndMenuMusic();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const updateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
    engineRef.current?.updateSettings(next);
  };

  const handleChangeLanguage = (lang: Language) => {
    sound.unlock();
    sound.playMenuClick();
    updateSettings({ ...settings, language: lang });
  };

  const handleToggleMute = () => {
    sound.unlock();
    updateSettings({ ...settings, muted: !settings.muted });
  };

  const handleResetProgress = () => {
    const fresh = resetProgress();
    setProgress(fresh);
    sound.playMenuClick();
  };

  const handleStart = (levelIdx: number) => {
    setModal('NONE');
    engineRef.current?.startGame(levelIdx, coop);
  };

  const screen = hud?.screen ?? 'TITLE_MENU';
  const showTouch =
    screen === 'PLAYING' &&
    modal === 'NONE' &&
    (settings.touchControls === 'ON' || (settings.touchControls === 'AUTO' && isTouchDevice));

  return (
    <main className="relative w-screen h-screen bg-[#0b0e13] overflow-hidden flex items-center justify-center">
      {/* Crisp Pixel-Art Game Canvas */}
      <canvas
        ref={canvasRef}
        className="pixel-canvas w-full h-full object-contain bg-[#0b0e13]"
      />

      {/* Optional subtle CRT scanline overlay */}
      {settings.scanlines && (
        <div className="crt-overlay pointer-events-none fixed inset-0 z-10 opacity-45" />
      )}

      {/* Main Menu */}
      {screen === 'TITLE_MENU' && modal === 'NONE' && (
        <MainMenu
          coop={coop}
          language={settings.language}
          t={t}
          progress={progress}
          onChangeLanguage={handleChangeLanguage}
          onToggleCoop={(v) => {
            sound.unlock();
            sound.playMenuClick();
            setCoop(v);
          }}
          onPlay={() => handleStart(0)}
          onOpenLevelSelect={() => {
            sound.unlock();
            sound.playMenuClick();
            setModal('LEVEL_SELECT');
          }}
          onOpenSettings={() => {
            sound.unlock();
            sound.playMenuClick();
            setModal('SETTINGS');
          }}
          onOpenHowToPlay={() => {
            sound.unlock();
            sound.playMenuClick();
            setModal('HOW_TO_PLAY');
          }}
          onOpenCredits={() => {
            sound.unlock();
            sound.playMenuClick();
            setModal('CREDITS');
          }}
        />
      )}

      {/* Active Gameplay HUD */}
      {hud && screen !== 'TITLE_MENU' && (
        <HudOverlay
          hud={hud}
          t={t}
          onPause={() => engineRef.current?.togglePause()}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Mobile Touch Controls */}
      <MobileControls
        visible={showTouch}
        t={t}
        onInput={(partial) => engineRef.current?.setTouchInput(partial)}
      />

      {/* Pause Modal */}
      {screen === 'PAUSED' && modal === 'NONE' && (
        <PauseModal
          t={t}
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => {
            setModal('NONE');
            engineRef.current?.restartLevel();
          }}
          onSettings={() => setModal('SETTINGS')}
          onMenu={() => {
            setModal('NONE');
            setProgress(loadProgress());
            engineRef.current?.returnToMenu();
          }}
        />
      )}

      {/* End States: Level Clear, Game Over, Victory */}
      {hud && (screen === 'LEVEL_CLEAR' || screen === 'GAME_OVER' || screen === 'VICTORY') && (
        <EndStateModal
          hud={hud}
          t={t}
          onNext={() => engineRef.current?.nextLevel()}
          onRestart={() => engineRef.current?.restartLevel()}
          onMenu={() => {
            setProgress(loadProgress());
            engineRef.current?.returnToMenu();
          }}
        />
      )}

      {/* Menu / Utility Modals */}
      {modal === 'LEVEL_SELECT' && (
        <LevelSelectModal
          progress={progress}
          t={t}
          onSelectLevel={(idx) => handleStart(idx)}
          onClose={() => setModal('NONE')}
        />
      )}

      {modal === 'SETTINGS' && (
        <SettingsModal
          settings={settings}
          t={t}
          onChange={updateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setModal('NONE')}
        />
      )}

      {modal === 'HOW_TO_PLAY' && (
        <HowToPlayModal t={t} onClose={() => setModal('NONE')} />
      )}

      {modal === 'CREDITS' && (
        <CreditsModal t={t} onClose={() => setModal('NONE')} />
      )}
    </main>
  );
}
