import { deleteCurrentAccount } from '@/store/accountActions';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import type { User } from '@/types';
import { buildRecipeQr, parseRecipeQr } from '@/utils/qrCode';

const user = (id: string): User => ({
  id,
  name: id,
  email: `${id}@test.tn`,
  salt: 'sel',
  passwordHash: 'hash',
  createdAt: '2026-12-01T00:00:00.000Z',
});

describe('buildRecipeQr', () => {
  it('produit un QR code relu par parseRecipeQr', () => {
    expect(parseRecipeQr(buildRecipeQr('r-007'))).toBe('r-007');
    expect(parseRecipeQr(buildRecipeQr('u-3f2a-91'))).toBe('u-3f2a-91');
  });
});

describe('deleteCurrentAccount', () => {
  beforeEach(() => {
    useAuthStore.setState({ users: { ines: user('ines'), sara: user('sara') }, currentUserId: 'ines' });
    useFavoritesStore.setState({ byUser: { ines: ['r-001'], sara: ['r-002'] } });
    useShoppingStore.setState({ byUser: { ines: [], sara: [] } });
    useJournalStore.setState({ byUser: { ines: [], sara: [] } });
    useRecipesStore.setState({ myRecipesByUser: { ines: [], sara: [] } });
  });

  it("supprime le compte connecté et ses données, sans toucher à l'autre compte", async () => {
    await deleteCurrentAccount();

    expect(useAuthStore.getState().currentUserId).toBeNull();
    expect(Object.keys(useAuthStore.getState().users)).toEqual(['sara']);
    expect(useFavoritesStore.getState().byUser).toEqual({ sara: ['r-002'] });
    expect(Object.keys(useShoppingStore.getState().byUser)).toEqual(['sara']);
    expect(Object.keys(useJournalStore.getState().byUser)).toEqual(['sara']);
    expect(Object.keys(useRecipesStore.getState().myRecipesByUser)).toEqual(['sara']);
  });
});

describe('usePreferencesStore', () => {
  it('garde un thème différent pour chaque compte', () => {
    usePreferencesStore.setState({ themeByUser: {} });
    useAuthStore.setState({ currentUserId: 'ines' });
    usePreferencesStore.getState().setThemeMode('dark');
    useAuthStore.setState({ currentUserId: 'sara' });
    usePreferencesStore.getState().setThemeMode('light');
    expect(usePreferencesStore.getState().themeByUser).toEqual({ ines: 'dark', sara: 'light' });
  });
});
