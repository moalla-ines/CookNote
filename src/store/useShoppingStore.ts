import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { Recipe, ShoppingItem } from '@/types';
import { generateId } from '@/utils/id';
import { scaleIngredients } from '@/utils/scaleQuantity';
import { useAuthStore } from './useAuthStore';
import { omitKey } from '@/utils/records';
import { zustandStorage } from './storage';

// Liste de courses séparée par utilisateur : { [userId]: ShoppingItem[] }.
interface ShoppingState {
  byUser: Record<string, ShoppingItem[]>;
}

interface ShoppingActions {
  addRecipe: (recipe: Recipe, servings: number) => void;
  toggleItem: (itemId: string) => void;
  removeChecked: () => void;
  clearAll: () => void;
  clearUserData: (userId: string) => void;
}

type ShoppingStore = ShoppingState & ShoppingActions;

const EMPTY: ShoppingItem[] = [];

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    (set) => {
      // Applique "update" à la liste de l'utilisateur connecté (rien si personne n'est connecté).
      const updateCurrentList = (update: (items: ShoppingItem[]) => ShoppingItem[]) => {
        const userId = useAuthStore.getState().currentUserId;
        if (!userId) return;
        set((state) => ({ byUser: { ...state.byUser, [userId]: update(state.byUser[userId] ?? EMPTY) } }));
      };

      return {
        byUser: {},

        // Ajouter une recette déjà présente remplace ses articles (nouvelles quantités) :
        // pas de doublons dans la liste.
        addRecipe: (recipe, servings) =>
          updateCurrentList((items) => [
            ...items.filter((item) => item.recipeId !== recipe.id),
            ...scaleIngredients(recipe.ingredients, recipe.servings, servings).map((ingredient) => ({
              ...ingredient,
              id: generateId(),
              recipeId: recipe.id,
              recipeTitle: recipe.title,
              checked: false,
            })),
          ]),

        toggleItem: (itemId) =>
          updateCurrentList((items) =>
            items.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item)),
          ),

        removeChecked: () => updateCurrentList((items) => items.filter((item) => !item.checked)),

        clearAll: () => updateCurrentList(() => EMPTY),

        clearUserData: (userId) => set((state) => ({ byUser: omitKey(state.byUser, userId) })),
      };
    },
    {
      name: 'shopping',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ byUser: state.byUser }),
    },
  ),
);

// ---------- Sélecteurs et hooks dédiés ----------

const selectItemsOf =
  (userId: string | null) =>
  (state: ShoppingStore): ShoppingItem[] =>
    userId ? state.byUser[userId] ?? EMPTY : EMPTY;

// Valeur dérivée calculée par un sélecteur : « x / y articles achetés ».
// Le sélecteur renvoie un nouvel objet : useShallow évite un re-rendu à chaque fois.
export const selectProgress =
  (userId: string | null) =>
  (state: ShoppingStore): { checked: number; total: number } => {
    const items = selectItemsOf(userId)(state);
    return { checked: items.filter((item) => item.checked).length, total: items.length };
  };

export function useShoppingItems(): ShoppingItem[] {
  const userId = useAuthStore((s) => s.currentUserId);
  return useShoppingStore(selectItemsOf(userId));
}

export function useShoppingProgress(): { checked: number; total: number } {
  const userId = useAuthStore((s) => s.currentUserId);
  return useShoppingStore(useShallow(selectProgress(userId)));
}

export interface ShoppingSection {
  recipeId: string;
  title: string;
  data: ShoppingItem[];
}

// Regroupe les articles par recette, dans l'ordre d'ajout (format attendu par SectionList).
export function groupByRecipe(items: ShoppingItem[]): ShoppingSection[] {
  const sections = new Map<string, ShoppingSection>();
  for (const item of items) {
    const section = sections.get(item.recipeId);
    if (section) section.data.push(item);
    else sections.set(item.recipeId, { recipeId: item.recipeId, title: item.recipeTitle, data: [item] });
  }
  return [...sections.values()];
}
