import { useAuthStore } from '@/store/useAuthStore';
import { isPersonalRecipeId, selectMyRecipes, useMyRecipesStore } from '@/store/useMyRecipesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { hasRecipeErrors, toRecipeDraft, validateRecipeForm, type RecipeFormValues } from '@/utils/validators';

const validForm: RecipeFormValues = {
  title: 'Lablabi',
  category: 'plat',
  difficulty: 'facile',
  durationMin: '25',
  servings: '2',
  image: '',
  ingredients: [
    { key: 'a', name: 'Pois chiches', quantity: '1', unit: 'boîte' },
    { key: 'b', name: 'Cumin', quantity: '0,5', unit: 'c. à café' },
    { key: 'c', name: '', quantity: '', unit: '' },
  ],
  steps: [
    { key: 'd', text: 'Chauffer les pois chiches avec le cumin.' },
    { key: 'e', text: '' },
  ],
};

describe('validateRecipeForm', () => {
  it('accepte un formulaire valide (virgule décimale comprise)', () => {
    expect(hasRecipeErrors(validateRecipeForm(validForm))).toBe(false);
  });

  it('exige au moins un ingrédient et une étape', () => {
    const errors = validateRecipeForm({ ...validForm, ingredients: [{ key: 'x', name: '', quantity: '', unit: '' }], steps: [] });
    expect(errors.ingredients).toBeDefined();
    expect(errors.steps).toBeDefined();
  });

  it('refuse une quantité non numérique ou nulle', () => {
    const errors = validateRecipeForm({
      ...validForm,
      ingredients: [
        { key: 'a', name: 'Sel', quantity: 'un peu', unit: '' },
        { key: 'b', name: 'Eau', quantity: '0', unit: 'ml' },
      ],
    });
    expect(Object.keys(errors.ingredientRows)).toEqual(['a', 'b']);
  });

  it('refuse plus de 8 personnes et une durée invalide', () => {
    const errors = validateRecipeForm({ ...validForm, servings: '12', durationMin: 'vingt' });
    expect(errors.servings).toBeDefined();
    expect(errors.durationMin).toBeDefined();
  });

  it('convertit le formulaire en recette propre', () => {
    const draft = toRecipeDraft(validForm);
    expect(draft.ingredients).toEqual([
      { name: 'Pois chiches', quantity: 1, unit: 'boîte' },
      { name: 'Cumin', quantity: 0.5, unit: 'c. à café' },
    ]);
    expect(draft.steps).toEqual(['Chauffer les pois chiches avec le cumin.']);
    expect(draft.durationMin).toBe(25);
  });
});

describe('useMyRecipesStore', () => {
  beforeEach(async () => {
    useAuthStore.setState({ users: {}, currentUserId: null, status: 'idle', error: null });
    useMyRecipesStore.setState({ byUser: {} });
    await useAuthStore.getState().register({ name: 'Ines', email: 'ines@mail.com', password: 'motdepasse' });
  });

  const mine = () => selectMyRecipes(useAuthStore.getState().currentUserId)(useMyRecipesStore.getState());

  it('crée, modifie puis supprime une recette personnelle', () => {
    const id = useMyRecipesStore.getState().addRecipe(toRecipeDraft(validForm)) ?? '';
    expect(isPersonalRecipeId(id)).toBe(true);
    expect(mine()).toHaveLength(1);

    useMyRecipesStore.getState().updateRecipe(id, { ...toRecipeDraft(validForm), title: 'Lablabi épicé' });
    expect(mine()[0]?.title).toBe('Lablabi épicé');

    useMyRecipesStore.getState().deleteRecipe(id);
    expect(mine()).toHaveLength(0);
  });

  it('la fiche retrouve une recette personnelle par son id', async () => {
    const id = useMyRecipesStore.getState().addRecipe(toRecipeDraft(validForm)) ?? '';
    const recipe = await useRecipesStore.getState().fetchRecipe(id);
    expect(recipe.title).toBe('Lablabi');
  });

  it("n'est pas visible depuis un autre compte", async () => {
    useMyRecipesStore.getState().addRecipe(toRecipeDraft(validForm));
    useAuthStore.getState().logout();
    await useAuthStore.getState().register({ name: 'Sami', email: 'sami@mail.com', password: 'motdepasse' });
    expect(mine()).toHaveLength(0);
  });
});
