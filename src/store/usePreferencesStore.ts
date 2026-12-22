import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemeMode } from '@/theme';
import { zustandStorage } from './storage';

interface PreferencesState {
  // null : on suit le thème du téléphone tant que l'utilisateur n'a rien choisi.
  themeMode: ThemeMode | null;
  setThemeMode: (mode: ThemeMode) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themeMode: null,
      setThemeMode: (themeMode) => set({ themeMode }),
    }),
    {
      name: 'preferences',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ themeMode: state.themeMode }),
    },
  ),
);
