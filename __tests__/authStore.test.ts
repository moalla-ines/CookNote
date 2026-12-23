import { selectIsSignedIn, useAuthStore } from '@/store/useAuthStore';

const ines = { name: 'Ines', email: 'Ines@Mail.com', password: 'motdepasse' };

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ users: {}, currentUserId: null, status: 'idle', error: null });
  });

  it('est rechargé depuis le stockage au démarrage', () => {
    expect(useAuthStore.getState().hasHydrated).toBe(true);
  });

  it('passe par loading puis success, sans stocker le mot de passe en clair', async () => {
    const promise = useAuthStore.getState().register(ines);
    expect(useAuthStore.getState().status).toBe('loading');
    expect(await promise).toBe(true);
    const state = useAuthStore.getState();
    expect(state.status).toBe('success');
    expect(selectIsSignedIn(state)).toBe(true);
    const user = Object.values(state.users)[0];
    expect(user?.email).toBe('ines@mail.com');
    expect(user?.passwordHash).not.toContain('motdepasse');
    expect(user?.salt).toHaveLength(32);
  });

  it('refuse un deuxième compte avec le même email (casse ignorée)', async () => {
    await useAuthStore.getState().register(ines);
    expect(await useAuthStore.getState().register({ ...ines, email: 'ines@mail.COM' })).toBe(false);
    expect(useAuthStore.getState().status).toBe('error');
  });

  it('donne deux hash différents pour le même mot de passe', async () => {
    await useAuthStore.getState().register(ines);
    await useAuthStore.getState().register({ ...ines, email: 'autre@mail.com' });
    const [a, b] = Object.values(useAuthStore.getState().users);
    expect(a?.passwordHash).not.toBe(b?.passwordHash);
  });

  it('connecte avec le bon mot de passe et refuse le mauvais (message générique)', async () => {
    await useAuthStore.getState().register(ines);
    useAuthStore.getState().logout();
    expect(await useAuthStore.getState().login({ email: ines.email, password: 'mauvais!!' })).toBe(false);
    expect(useAuthStore.getState().error).toBe('Identifiants incorrects.');
    expect(await useAuthStore.getState().login({ email: ' INES@mail.com ', password: ines.password })).toBe(true);
    expect(selectIsSignedIn(useAuthStore.getState())).toBe(true);
  });

  it('se déconnecte sans supprimer le compte', async () => {
    await useAuthStore.getState().register(ines);
    useAuthStore.getState().logout();
    expect(selectIsSignedIn(useAuthStore.getState())).toBe(false);
    expect(Object.keys(useAuthStore.getState().users)).toHaveLength(1);
  });
});
