import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AsyncStatus, Category, Difficulty, Recipe, RecipeDraft } from '@/types';
import { CATEGORIES } from '@/types';
import { recipeRepository } from '@/repositories/recipeRepository';
import { generateId } from '@/utils/id';
import { deletePhoto } from '@/utils/photoStorage';
import { omitKey } from '@/utils/records';
import { useAuthStore } from './useAuthStore';
import { zustandStorage } from './storage';

// Deux sources de recettes dans un même store :
// - le catalogue, relu depuis le repository à chaque lancement (jamais persisté) ;
// - les recettes personnelles, persistées dans MMKV et séparées par compte : { [userId]: Recipe[] }.
interface RecipeState {
  recipes: Recipe[];
  status: AsyncStatus;
  error: string | null;

  dailyRecipe: Recipe | null;
  dailyStatus: AsyncStatus;

  searchResults: Recipe[];
  searchStatus: AsyncStatus;
  searchError: string | null;

  myRecipesByUser: Record<string, Recipe[]>;
}

interface RecipeActions {
  loadRecipes: () => Promise<void>;
  drawDailyRecipe: () => Promise<void>;
  search: (query: string) => Promise<void>;
  fetchRecipe: (id: string) => Promise<Recipe>;

  // CRUD des recettes personnelles. addRecipe renvoie l'id créé, ou null si personne n'est connecté.
  addRecipe: (draft: RecipeDraft) => string | null;
  updateRecipe: (id: string, draft: RecipeDraft) => void;
  deleteRecipe: (id: string) => void;
  // Suppression du compte : efface ses recettes personnelles et leurs photos.
  clearUserData: (userId: string) => Promise<void>;
}

type RecipeStore = RecipeState & RecipeActions;

const EMPTY: Recipe[] = [];

// Préfixe "u-" : on distingue d'un coup d'œil une recette personnelle d'une recette du catalogue (r-001).
export const isPersonalRecipeId = (id: string): boolean => id.startsWith('u-');

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
}

// Numéro de la dernière recherche lancée : une réponse plus ancienne qui arrive
// en retard ne doit pas écraser les résultats de la recherche la plus récente.
let latestSearchId = 0;

export const useRecipesStore = create<RecipeStore>()(
  persist(
    (set, get) => {
      // Applique une modification à la liste de recettes personnelles de l'utilisateur connecté.
      const updateMyRecipes = (update: (recipes: Recipe[]) => Recipe[]): boolean => {
        const userId = useAuthStore.getState().currentUserId;
        if (!userId) return false;
        set((state) => ({
          myRecipesByUser: { ...state.myRecipesByUser, [userId]: update(state.myRecipesByUser[userId] ?? EMPTY) },
        }));
        return true;
      };

      return {
        recipes: [],
        status: 'idle',
        error: null,
        dailyRecipe: null,
        dailyStatus: 'idle',
        searchResults: [],
        searchStatus: 'idle',
        searchError: null,
        myRecipesByUser: {},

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

        addRecipe: (draft) => {
          const recipe: Recipe = { ...draft, id: `u-${generateId()}` };
          return updateMyRecipes((recipes) => [recipe, ...recipes]) ? recipe.id : null;
        },

        updateRecipe: (id, draft) => {
          updateMyRecipes((recipes) => recipes.map((r) => (r.id === id ? { ...draft, id } : r)));
        },

        deleteRecipe: (id) => {
          const image = findMyRecipe(id)?.image;
          updateMyRecipes((recipes) => recipes.filter((r) => r.id !== id));
          // On supprime aussi la photo copiée : sinon elle resterait sur le téléphone.
          if (image) void deletePhoto(image);
        },

        clearUserData: async (userId) => {
          const recipes = get().myRecipesByUser[userId] ?? EMPTY;
          set((state) => ({ myRecipesByUser: omitKey(state.myRecipesByUser, userId) }));
          // deletePhoto ignore les images du catalogue : seules les photos copiées sont supprimées.
          await Promise.all(recipes.map((recipe) => (recipe.image ? deletePhoto(recipe.image) : Promise.resolve())));
        },
      };
    },
    {
      name: 'recipes',
      storage: createJSONStorage(() => zustandStorage),
      // Seules les recettes personnelles sont sauvegardées ; le catalogue vient du repository.
      partialize: (state) => ({ myRecipesByUser: state.myRecipesByUser }),
    },
  ),
);

// ---------- Recettes personnelles : sélecteurs et hooks dédiés ----------

export const selectMyRecipes =
  (userId: string | null) =>
  (state: RecipeStore): Recipe[] =>
    userId ? state.myRecipesByUser[userId] ?? EMPTY : EMPTY;

export function useMyRecipes(): Recipe[] {
  const userId = useAuthStore((s) => s.currentUserId);
  return useRecipesStore(selectMyRecipes(userId));
}

// Lecture ponctuelle (hors composant), utilisée par fetchRecipe.
export function findMyRecipe(id: string): Recipe | undefined {
  const userId = useAuthStore.getState().currentUserId;
  return selectMyRecipes(userId)(useRecipesStore.getState()).find((r) => r.id === id);
}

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

export const selectRecipesByCategory = (category: Category) => (state: RecipeStore) =>
  state.recipes.filter((r) => r.category === category);
