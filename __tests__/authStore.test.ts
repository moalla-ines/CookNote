// MMKV et quick-crypto sont des modules natifs : on les remplace par des versions JavaScript.
jest.mock('react-native-mmkv', () => {
  const data = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string) => data.get(key),
      set: (key: string, value: string) => data.set(key, value),
      remove: (key: string) => data.delete(key),
    }),
  };
});

// Fonctions de Node.js utilisées à la place de quick-crypto (mêmes signatures).
interface NodeCrypto {
  randomBytes: (size: number) => { toString: (encoding: string) => string };
  pbkdf2Sync: (password: string, salt: string, iterations: number, keylen: number, digest: string) => {
    toString: (encoding: string) => string;
  };
  randomUUID: () => string;
}

jest.mock('react-native-quick-crypto', () => {
  const nodeCrypto = jest.requireActual<NodeCrypto>('crypto');
  return {
    __esModule: true,
    default: {
      randomBytes: nodeCrypto.randomBytes,
      pbkdf2Sync: nodeCrypto.pbkdf2Sync,
      randomUUID: nodeCrypto.randomUUID,
    },
  };
});

import { selectIsSignedIn, useAuthStore } from '@/store/useAuthStore';

const ines = { name: 'Ines', email: 'Ines@Mail.com', password: 'motdepasse' };

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ users: {}, currentUserId: null });
  });

  it('est rechargé depuis le stockage au démarrage', () => {
    expect(useAuthStore.getState().hasHydrated).toBe(true);
  });

  it("inscrit un utilisateur, le connecte et ne stocke pas le mot de passe en clair", () => {
    expect(useAuthStore.getState().register(ines)).toEqual({ ok: true });
    const state = useAuthStore.getState();
    expect(selectIsSignedIn(state)).toBe(true);
    const user = Object.values(state.users)[0];
    expect(user?.email).toBe('ines@mail.com');
    expect(user?.passwordHash).not.toContain('motdepasse');
    expect(user?.salt).toHaveLength(32);
  });

  it("refuse un deuxième compte avec le même email (casse ignorée)", () => {
    useAuthStore.getState().register(ines);
    const result = useAuthStore.getState().register({ ...ines, email: 'ines@mail.COM' });
    expect(result.ok).toBe(false);
  });

  it('donne deux hash différents pour le même mot de passe', () => {
    useAuthStore.getState().register(ines);
    useAuthStore.getState().register({ ...ines, email: 'autre@mail.com' });
    const [a, b] = Object.values(useAuthStore.getState().users);
    expect(a?.passwordHash).not.toBe(b?.passwordHash);
  });

  it('connecte avec le bon mot de passe et refuse le mauvais', () => {
    useAuthStore.getState().register(ines);
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().login({ email: ines.email, password: 'mauvais!!' }).ok).toBe(false);
    expect(useAuthStore.getState().login({ email: ' INES@mail.com ', password: ines.password }).ok).toBe(true);
    expect(selectIsSignedIn(useAuthStore.getState())).toBe(true);
  });

  it('se déconnecte sans supprimer le compte', () => {
    useAuthStore.getState().register(ines);
    useAuthStore.getState().logout();
    expect(selectIsSignedIn(useAuthStore.getState())).toBe(false);
    expect(Object.keys(useAuthStore.getState().users)).toHaveLength(1);
  });
});
