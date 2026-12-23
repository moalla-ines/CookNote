import { useAuthStore } from '@/store/useAuthStore';
import { groupByRecipe, selectProgress, useShoppingStore } from '@/store/useShoppingStore';
import type { Recipe } from '@/types';

const pates: Recipe = {
  id: 'r-001',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: '',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
  ],
  steps: ['Cuire'],
};
const crepes: Recipe = { ...pates, id: 'r-009', title: 'Crêpes', ingredients: [{ name: 'Farine', quantity: 250, unit: 'g' }] };

const itemsOf = (userId: string | null) => (userId ? useShoppingStore.getState().byUser[userId] ?? [] : []);

describe('useShoppingStore', () => {
  let userId: string | null = null;

  beforeEach(async () => {
    useAuthStore.setState({ users: {}, currentUserId: null, status: 'idle', error: null });
    useShoppingStore.setState({ byUser: {} });
    await useAuthStore.getState().register({ name: 'Ines', email: 'ines@mail.com', password: 'motdepasse' });
    userId = useAuthStore.getState().currentUserId;
  });

  it('ajoute les ingrédients avec les quantités recalculées', () => {
    useShoppingStore.getState().addRecipe(pates, 3);
    expect(itemsOf(userId).map((i) => [i.name, i.quantity])).toEqual([['Pâtes', 300], ['Thon', 1.5]]);
  });

  it('remplace les articles si la même recette est ajoutée deux fois', () => {
    useShoppingStore.getState().addRecipe(pates, 2);
    useShoppingStore.getState().addRecipe(pates, 4);
    expect(itemsOf(userId)).toHaveLength(2);
    expect(itemsOf(userId)[0]?.quantity).toBe(400);
  });

  it('regroupe par recette et compte les articles achetés', () => {
    const store = useShoppingStore.getState();
    store.addRecipe(pates, 2);
    store.addRecipe(crepes, 4);
    const firstId = itemsOf(userId)[0]?.id ?? '';
    store.toggleItem(firstId);

    expect(groupByRecipe(itemsOf(userId)).map((s) => [s.title, s.data.length])).toEqual([['Pâtes au thon', 2], ['Crêpes', 1]]);
    expect(selectProgress(userId)(useShoppingStore.getState())).toEqual({ checked: 1, total: 3 });

    store.removeChecked();
    expect(selectProgress(userId)(useShoppingStore.getState())).toEqual({ checked: 0, total: 2 });
    store.clearAll();
    expect(itemsOf(userId)).toHaveLength(0);
  });

  it("ne partage pas la liste entre deux comptes", async () => {
    useShoppingStore.getState().addRecipe(pates, 2);
    useAuthStore.getState().logout();
    await useAuthStore.getState().register({ name: 'Sami', email: 'sami@mail.com', password: 'motdepasse' });
    expect(itemsOf(useAuthStore.getState().currentUserId)).toHaveLength(0);
    expect(itemsOf(userId)).toHaveLength(2);
  });
});
