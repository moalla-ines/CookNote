import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Recipe, RecipeDraft } from '@/types';
import { generateId } from '@/utils/id';
import { useAuthStore } from './useAuthStore';
import { zustandStorage } from './storage';

// Recettes créées par l'utilisateur, séparées par compte : { [userId]: Recipe[] }.
interface MyRecipesState {
  byUser: Record<string, Recipe[]>;
}

interface MyRecipesActions {
  // Renvoie l'id de la recette créée (pour ouvrir sa fiche), ou null si personne n'est connecté.
  addRecipe: (draft: RecipeDraft) => string | null;
  updateRecipe: (id: string, draft: RecipeDraft) => void;
  deleteRecipe: (id: string) => void;
}

type MyRecipesStore = MyRecipesState & MyRecipesActions;

const EMPTY: Recipe[] = [];

// Préfixe "u-" : on distingue d'un coup d'œil une recette personnelle d'une recette du catalogue (r-001).
export const isPersonalRecipeId = (id: string): boolean => id.startsWith('u-');

export const useMyRecipesStore = create<MyRecipesStore>()(
  persist(
    (set) => {
      const updateCurrentList = (update: (recipes: Recipe[]) => Recipe[]): boolean => {
        const userId = useAuthStore.getState().currentUserId;
        if (!userId) return false;
        set((state) => ({ byUser: { ...state.byUser, [userId]: update(state.byUser[userId] ?? EMPTY) } }));
        return true;
      };

      return {
        byUser: {},

        addRecipe: (draft) => {
          const recipe: Recipe = { ...draft, id: `u-${generateId()}` };
          return updateCurrentList((recipes) => [recipe, ...recipes]) ? recipe.id : null;
        },

        updateRecipe: (id, draft) => {
          updateCurrentList((recipes) => recipes.map((r) => (r.id === id ? { ...draft, id } : r)));
        },

        deleteRecipe: (id) => {
          updateCurrentList((recipes) => recipes.filter((r) => r.id !== id));
        },
      };
    },
    {
      name: 'my-recipes',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ byUser: state.byUser }),
    },
  ),
);

// ---------- Sélecteurs et hooks dédiés ----------

export const selectMyRecipes =
  (userId: string | null) =>
  (state: MyRecipesStore): Recipe[] =>
    userId ? state.byUser[userId] ?? EMPTY : EMPTY;

export function useMyRecipes(): Recipe[] {
  const userId = useAuthStore((s) => s.currentUserId);
  return useMyRecipesStore(selectMyRecipes(userId));
}

// Lecture ponctuelle (hors composant) : utilisée par useRecipesStore.fetchRecipe.
export function findMyRecipe(id: string): Recipe | undefined {
  const userId = useAuthStore.getState().currentUserId;
  return selectMyRecipes(userId)(useMyRecipesStore.getState()).find((r) => r.id === id);
}
