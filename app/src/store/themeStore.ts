import { create } from 'zustand';
import * as storage from 'expo-secure-store';
import { ThemeMode } from '../constants/theme';

const THEME_KEY = 'theme.mode';

function getInitialMode(): ThemeMode {
  const saved = storage.getItem(THEME_KEY) as ThemeMode | undefined;
  if (saved === 'dark' || saved === 'light') return saved;
  return 'dark';
}

interface ThemeState {
  mode: ThemeMode;
  toggle: () => void;
  setMode: (mode: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: getInitialMode(),
  toggle: () =>
    set((s) => {
      const next: ThemeMode = s.mode === 'dark' ? 'light' : 'dark';
      storage.setItem(THEME_KEY, next);
      return { mode: next };
    }),
  setMode: (mode) => {
    storage.setItem(THEME_KEY, mode);
    set({ mode });
  },
}));
