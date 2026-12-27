import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { Recipe } from '@/types';
import { useAuthStore } from './useAuthStore';
import { useRecipesStore, useMyRecipes } from './useRecipesStore';
import { omitKey } from '@/utils/records';
import { zustandStorage } from './storage';

// Favoris séparés par utilisateur : { [userId]: [recipeId, ...] }.
interface FavoritesState {
  byUser: Record<string, string[]>;
}

interface FavoritesActions {
  toggleFavorite: (recipeId: string) => void;
  // Suppression du compte : efface les favoris de cet utilisateur.
  clearUserData: (userId: string) => void;
}

type FavoritesStore = FavoritesState & FavoritesActions;

const EMPTY: string[] = [];

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      byUser: {},
      toggleFavorite: (recipeId) => {
        const userId = useAuthStore.getState().currentUserId;
        if (!userId) return;
        set((state) => {
          const current = state.byUser[userId] ?? EMPTY;
          const next = current.includes(recipeId)
            ? current.filter((id) => id !== recipeId)
            : [...current, recipeId];
          return { byUser: { ...state.byUser, [userId]: next } };
        });
      },
      clearUserData: (userId) => set((state) => ({ byUser: omitKey(state.byUser, userId) })),
    }),
    {
      name: 'favorites',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ byUser: state.byUser }),
    },
  ),
);

// ---------- Hooks dédiés ----------

// Identifiants favoris de l'utilisateur connecté. EMPTY (constante) évite de créer
// un nouveau tableau à chaque rendu quand il n'a encore aucun favori.
export function useFavoriteIds(): string[] {
  const userId = useAuthStore((state) => state.currentUserId);
  return useFavoritesStore((state) => (userId ? state.byUser[userId] ?? EMPTY : EMPTY));
}

export function useIsFavorite(recipeId: string): boolean {
  return useFavoriteIds().includes(recipeId);
}

// Recettes favorites complètes, prises dans le catalogue chargé.
// useShallow : filter() crée un nouveau tableau à chaque appel ; on ne re-rend
// que si les recettes qu'il contient changent vraiment.
export function useFavoriteRecipes(): Recipe[] {
  const ids = useFavoriteIds();
  const fromCatalog = useRecipesStore(useShallow((state) => state.recipes.filter((r) => ids.includes(r.id))));
  const mine = useMyRecipes();
  // Une recette personnelle peut aussi être mise en favori.
  return useMemo(() => [...mine.filter((r) => ids.includes(r.id)), ...fromCatalog], [mine, ids, fromCatalog]);
}

// Valeur dérivée : nombre de favoris de l'utilisateur connecté.
export function useFavoritesCount(): number {
  return useFavoriteIds().length;
}
