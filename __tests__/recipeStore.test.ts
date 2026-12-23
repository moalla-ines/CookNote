import { setSimulateErrors } from '@/repositories/recipeRepository';
import { applyFilters, countByCategory, useRecipesStore } from '@/store/useRecipesStore';

// Le repository simule un délai de 300 à 800 ms par requête.
jest.setTimeout(15000);

describe('useRecipesStore', () => {
  beforeEach(() => {
    setSimulateErrors(false);
    useRecipesStore.setState({ recipes: [], status: 'idle', error: null });
  });

  it('charge les 20 recettes du catalogue', async () => {
    const promise = useRecipesStore.getState().loadRecipes();
    expect(useRecipesStore.getState().status).toBe('loading');
    await promise;
    expect(useRecipesStore.getState().status).toBe('success');
    expect(useRecipesStore.getState().recipes).toHaveLength(20);
  });

  it("passe en erreur à la 3e requête quand la simulation est activée", async () => {
    setSimulateErrors(true);
    const { loadRecipes } = useRecipesStore.getState();
    await loadRecipes();
    await loadRecipes();
    expect(useRecipesStore.getState().status).toBe('success');
    await loadRecipes();
    expect(useRecipesStore.getState().status).toBe('error');
    expect(useRecipesStore.getState().error).toMatch(/Réessayez/);
  });

  it('cherche sans tenir compte des accents ni de la casse', async () => {
    await useRecipesStore.getState().search('CREPE');
    expect(useRecipesStore.getState().searchResults.map((r) => r.title)).toContain('Crêpes');
  });

  it('calcule les valeurs dérivées : filtres et nombre par catégorie', async () => {
    await useRecipesStore.getState().loadRecipes();
    const { recipes } = useRecipesStore.getState();
    const quickEasy = applyFilters(recipes, { difficulty: 'facile', maxDuration: 15 });
    expect(quickEasy.every((r) => r.difficulty === 'facile' && r.durationMin <= 15)).toBe(true);
    expect(countByCategory(recipes)).toEqual({ entree: 4, plat: 4, dessert: 4, 'petit-dejeuner': 4, snack: 4 });
  });
});
