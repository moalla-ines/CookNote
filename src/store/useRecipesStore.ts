import { create } from 'zustand';
import type { AsyncStatus, Category, Difficulty, Recipe } from '@/types';
import { CATEGORIES } from '@/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import { findMyRecipe } from './useMyRecipesStore';

// Le catalogue n'est pas persisté : il est relu depuis le repository à chaque lancement.
interface RecipeState {
  recipes: Recipe[];
  status: AsyncStatus;
  error: string | null;

  dailyRecipe: Recipe | null;
  dailyStatus: AsyncStatus;

  searchResults: Recipe[];
  searchStatus: AsyncStatus;
  searchError: string | null;

  loadRecipes: () => Promise<void>;
  drawDailyRecipe: () => Promise<void>;
  search: (query: string) => Promise<void>;
  fetchRecipe: (id: string) => Promise<Recipe>;
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

// Numéro de la dernière recherche lancée : une réponse plus ancienne qui arrive
// en retard ne doit pas écraser les résultats de la recherche la plus récente.
let latestSearchId = 0;

export const useRecipesStore = create<RecipeState>()((set, get) => ({
  recipes: [],
  status: 'idle',
  error: null,
  dailyRecipe: null,
  dailyStatus: 'idle',
  searchResults: [],
  searchStatus: 'idle',
  searchError: null,

  loadRecipes: async () => {
    set({ status: 'loading', error: null });
    try {
      const recipes = await recipeRepository.getAll();
      set({ recipes, status: 'success' });
    } catch (error) {
      set({ status: 'error', error: toMessage(error) });
    }
  },

  drawDailyRecipe: async () => {
    set({ dailyStatus: 'loading' });
    try {
      const recipe = await recipeRepository.getRandom(get().dailyRecipe?.id);
      set({ dailyRecipe: recipe, dailyStatus: 'success' });
    } catch {
      set({ dailyStatus: 'error' });
    }
  },

  search: async (query) => {
    const searchId = ++latestSearchId;
    set({ searchStatus: 'loading', searchError: null });
    try {
      const results = await recipeRepository.search(query);
      if (searchId === latestSearchId) set({ searchResults: results, searchStatus: 'success' });
    } catch (error) {
      if (searchId === latestSearchId) set({ searchStatus: 'error', searchError: toMessage(error) });
    }
  },

  // Utilisé par la fiche recette (et le scan QR) : recettes personnelles, puis catalogue
  // déjà chargé, et sinon le repository (qui lève RecipeNotFoundError si l'id est inconnu).
  fetchRecipe: async (id) => {
    const cached = findMyRecipe(id) ?? get().recipes.find((r) => r.id === id);
    return cached ?? recipeRepository.getById(id);
  },
}));

// ---------- Filtres et valeurs dérivées ----------

export interface RecipeFilters {
  difficulty: Difficulty | null;
  maxDuration: number | null;
}

export function applyFilters(recipes: Recipe[], { difficulty, maxDuration }: RecipeFilters): Recipe[] {
  return recipes.filter(
    (r) =>
      (difficulty === null || r.difficulty === difficulty) &&
      (maxDuration === null || r.durationMin <= maxDuration),
  );
}

// Valeur dérivée : nombre de recettes par catégorie (calculé, jamais stocké).
export function countByCategory(recipes: Recipe[]): Record<Category, number> {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const recipe of recipes) counts[recipe.category] += 1;
  return counts;
}

export const selectRecipesByCategory = (category: Category) => (state: RecipeState) =>
  state.recipes.filter((r) => r.category === category);
