import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemeMode } from '@/theme';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import { zustandStorage } from './storage';

interface PreferencesState {
  // null : on suit le thème du téléphone tant que l'utilisateur n'a rien choisi.
  themeMode: ThemeMode | null;
  // Mode démo : une requête sur 3 du repository échoue (bouton Réessayer).
  simulateErrors: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setSimulateErrors: (enabled: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themeMode: null,
      simulateErrors: false,
      setThemeMode: (themeMode) => set({ themeMode }),
      setSimulateErrors: (enabled) => {
        setSimulateErrors(enabled);
        set({ simulateErrors: enabled });
      },
    }),
    {
      name: 'preferences',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ themeMode: state.themeMode, simulateErrors: state.simulateErrors }),
      // Au démarrage, on transmet le réglage sauvegardé au repository.
      onRehydrateStorage: () => (state) => {
        if (state) setSimulateErrors(state.simulateErrors);
      },
    },
  ),
);
