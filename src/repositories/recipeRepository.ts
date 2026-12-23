import recipesData from '../../assets/data/recipes.json';
import type { Category, Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';
import { DataSourceError, RecipeNotFoundError } from './errors';

// ---------- Chargement et validation du catalogue (une seule fois) ----------

function loadCatalog(raw: unknown): Recipe[] {
  if (!Array.isArray(raw)) {
    throw new Error('recipes.json doit contenir un tableau de recettes.');
  }
  const valid = raw.filter(isRecipe);
  if (__DEV__ && valid.length !== raw.length) {
    console.warn(`recipes.json : ${raw.length - valid.length} recette(s) invalide(s) ignorée(s).`);
  }
  return valid;
}

const catalog: readonly Recipe[] = loadCatalog(recipesData);

// ---------- Simulation d'une vraie source de données ----------

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;

let simulateErrors = false;
let requestCount = 0;

// Appelé par le réglage « Simuler des erreurs » du Profil (via un store).
export function setSimulateErrors(enabled: boolean): void {
  simulateErrors = enabled;
  requestCount = 0;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Toutes les requêtes passent par ici : délai de 300 à 800 ms,
// puis échec d'une requête sur 3 si le mode est activé.
async function request<T>(getResult: () => T): Promise<T> {
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
  await wait(delay);

  if (simulateErrors) {
    requestCount += 1;
    if (requestCount % 3 === 0) {
      throw new DataSourceError();
    }
  }
  return getResult();
}

// Recherche insensible à la casse et aux accents : « creme » trouve « Crème ».
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .trim();
}

// ---------- API publique : seul point d'accès au catalogue ----------

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return request(() => [...catalog]);
  },

  getById(id: string): Promise<Recipe> {
    return request(() => {
      const recipe = catalog.find((r) => r.id === id);
      if (!recipe) {
        throw new RecipeNotFoundError(id);
      }
      return recipe;
    });
  },

  getByCategory(category: Category): Promise<Recipe[]> {
    return request(() => catalog.filter((r) => r.category === category));
  },

  search(text: string): Promise<Recipe[]> {
    const query = normalize(text);
    return request(() =>
      query === ''
        ? [...catalog]
        : catalog.filter(
            (r) =>
              normalize(r.title).includes(query) ||
              r.ingredients.some((ing) => normalize(ing.name).includes(query)),
          ),
    );
  },

  // excludeId : évite de retirer la même recette avec « Tirer une autre ».
  getRandom(excludeId?: string): Promise<Recipe> {
    return request(() => {
      const pool = catalog.filter((r) => r.id !== excludeId);
      const recipe = pool[Math.floor(Math.random() * pool.length)];
      if (!recipe) {
        throw new DataSourceError('Le catalogue est vide.');
      }
      return recipe;
    });
  },
};
