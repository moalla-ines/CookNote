import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';

describe('useFavoritesStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ users: {}, currentUserId: null });
    useFavoritesStore.setState({ byUser: {} });
  });

  it("sépare les favoris de chaque utilisateur", async () => {
    const auth = useAuthStore.getState();
    await auth.register({ name: 'Ines', email: 'ines@mail.com', password: 'motdepasse' });
    const ines = useAuthStore.getState().currentUserId;
    useFavoritesStore.getState().toggleFavorite('r-001');

    useAuthStore.getState().logout();
    await useAuthStore.getState().register({ name: 'Sami', email: 'sami@mail.com', password: 'motdepasse' });
    const sami = useAuthStore.getState().currentUserId;
    useFavoritesStore.getState().toggleFavorite('r-005');

    const { byUser } = useFavoritesStore.getState();
    expect(byUser[ines ?? '']).toEqual(['r-001']);
    expect(byUser[sami ?? '']).toEqual(['r-005']);
  });

  it('retire un favori quand on touche le cœur une deuxième fois', async () => {
    await useAuthStore.getState().register({ name: 'Ines', email: 'ines@mail.com', password: 'motdepasse' });
    const userId = useAuthStore.getState().currentUserId ?? '';
    useFavoritesStore.getState().toggleFavorite('r-001');
    useFavoritesStore.getState().toggleFavorite('r-001');
    expect(useFavoritesStore.getState().byUser[userId]).toEqual([]);
  });

  it("n'ajoute rien si personne n'est connecté", () => {
    useFavoritesStore.getState().toggleFavorite('r-001');
    expect(useFavoritesStore.getState().byUser).toEqual({});
  });
});
