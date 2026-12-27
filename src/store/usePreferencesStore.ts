import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemeMode } from '@/theme';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import { omitKey } from '@/utils/records';
import { useAuthStore } from './useAuthStore';
import { zustandStorage } from './storage';

// Clé utilisée tant que personne n'est connecté (écrans Connexion / Inscription).
const GUEST = 'guest';

interface PreferencesState {
  // Thème choisi, séparé par utilisateur : { [userId]: 'light' | 'dark' }.
  // Absent : on suit le thème du téléphone tant que l'utilisateur n'a rien choisi.
  themeByUser: Record<string, ThemeMode>;
  // Réglage de DÉVELOPPEMENT, commun au téléphone : une requête sur 3 du repository échoue.
  simulateErrors: boolean;
}

interface PreferencesActions {
  setThemeMode: (mode: ThemeMode) => void;
  setSimulateErrors: (enabled: boolean) => void;
  clearUserData: (userId: string) => void;
}

type PreferencesStore = PreferencesState & PreferencesActions;

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set) => ({
      themeByUser: {},
      simulateErrors: false,
      setThemeMode: (mode) => {
        const key = useAuthStore.getState().currentUserId ?? GUEST;
        set((state) => ({ themeByUser: { ...state.themeByUser, [key]: mode } }));
      },
      setSimulateErrors: (enabled) => {
        setSimulateErrors(enabled);
        set({ simulateErrors: enabled });
      },
      clearUserData: (userId) => set((state) => ({ themeByUser: omitKey(state.themeByUser, userId) })),
    }),
    {
      name: 'preferences',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ themeByUser: state.themeByUser, simulateErrors: state.simulateErrors }),
      // Au démarrage, on transmet le réglage sauvegardé au repository.
      onRehydrateStorage: () => (state) => {
        if (state) setSimulateErrors(state.simulateErrors);
      },
    },
  ),
);

// Thème de l'utilisateur connecté (ou du visiteur), undefined s'il n'a rien choisi.
export function useCurrentThemeMode(): ThemeMode | undefined {
  const key = useAuthStore((s) => s.currentUserId) ?? GUEST;
  return usePreferencesStore((s) => s.themeByUser[key]);
}
