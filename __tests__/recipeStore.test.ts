import { setSimulateErrors } from '@/repositories/recipeRepository';
import { applyFilters, countByCategory, useRecipeStore } from '@/store/useRecipeStore';

// Le repository simule un délai de 300 à 800 ms par requête.
jest.setTimeout(15000);

describe('useRecipeStore', () => {
  beforeEach(() => {
    setSimulateErrors(false);
    useRecipeStore.setState({ recipes: [], status: 'idle', error: null });
  });

  it('charge les 20 recettes du catalogue', async () => {
    const promise = useRecipeStore.getState().loadRecipes();
    expect(useRecipeStore.getState().status).toBe('loading');
    await promise;
    expect(useRecipeStore.getState().status).toBe('success');
    expect(useRecipeStore.getState().recipes).toHaveLength(20);
  });

  it("passe en erreur à la 3e requête quand la simulation est activée", async () => {
    setSimulateErrors(true);
    const { loadRecipes } = useRecipeStore.getState();
    await loadRecipes();
    await loadRecipes();
    expect(useRecipeStore.getState().status).toBe('success');
    await loadRecipes();
    expect(useRecipeStore.getState().status).toBe('error');
    expect(useRecipeStore.getState().error).toMatch(/Réessayez/);
  });

  it('cherche sans tenir compte des accents ni de la casse', async () => {
    await useRecipeStore.getState().search('CREPE');
    expect(useRecipeStore.getState().searchResults.map((r) => r.title)).toContain('Crêpes');
  });

  it('calcule les valeurs dérivées : filtres et nombre par catégorie', async () => {
    await useRecipeStore.getState().loadRecipes();
    const { recipes } = useRecipeStore.getState();
    const quickEasy = applyFilters(recipes, { difficulty: 'facile', maxDuration: 15 });
    expect(quickEasy.every((r) => r.difficulty === 'facile' && r.durationMin <= 15)).toBe(true);
    expect(countByCategory(recipes)).toEqual({ entree: 4, plat: 4, dessert: 4, 'petit-dejeuner': 4, snack: 4 });
  });
});
