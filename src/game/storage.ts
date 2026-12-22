import { DEFAULT_SETTINGS } from './constants';
import type { GameSettings, SavedProgress } from './types';

const PROGRESS_KEY = 'operation_last_strike_progress_v1';
const SETTINGS_KEY = 'operation_last_strike_settings_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  highScore: 0,
  unlockedLevel: 1,
  completedLevels: [],
  bestScores: {},
  bestKills: {},
  totalKills: 0,
};

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      highScore: Number(parsed.highScore) || 0,
      unlockedLevel: Math.min(5, Math.max(1, Number(parsed.unlockedLevel) || 1)),
      completedLevels: Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels.filter((n) => typeof n === 'number')
        : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      bestKills: parsed.bestKills && typeof parsed.bestKills === 'object' ? parsed.bestKills : {},
      totalKills: Number(parsed.totalKills) || 0,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function recordLevelResult(
  levelNumber: number,
  score: number,
  kills: number,
  cleared: boolean
): SavedProgress {
  const prev = loadProgress();
  const next: SavedProgress = {
    ...prev,
    highScore: Math.max(prev.highScore, score),
    bestScores: {
      ...prev.bestScores,
      [levelNumber]: Math.max(prev.bestScores[levelNumber] || 0, score),
    },
    bestKills: {
      ...prev.bestKills,
      [levelNumber]: Math.max(prev.bestKills[levelNumber] || 0, kills),
    },
    totalKills: prev.totalKills + kills,
    completedLevels: prev.completedLevels.slice(),
    unlockedLevel: prev.unlockedLevel,
  };

  if (cleared) {
    if (!next.completedLevels.includes(levelNumber)) {
      next.completedLevels.push(levelNumber);
    }
    if (levelNumber < 5) {
      next.unlockedLevel = Math.max(next.unlockedLevel, levelNumber + 1);
    }
  }

  saveProgress(next);
  return next;
}

export function resetProgress(): SavedProgress {
  const fresh = { ...DEFAULT_PROGRESS };
  saveProgress(fresh);
  return fresh;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const lang =
      parsed.language === 'uz' || parsed.language === 'ru' || parsed.language === 'en'
        ? parsed.language
        : DEFAULT_SETTINGS.language;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      language: lang,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}
