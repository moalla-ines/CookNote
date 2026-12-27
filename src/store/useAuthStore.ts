import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AsyncStatus, LoginInput, PublicUser, RegisterInput, User } from '@/types';
import { generateId } from '@/utils/id';
import { generateSalt, hashPassword, verifyPassword } from '@/utils/password';
import { normalizeEmail } from '@/utils/validators';
import { omitKey } from '@/utils/records';
import { zustandStorage } from './storage';

interface AuthState {
  users: Record<string, User>; // clé : id de l'utilisateur
  currentUserId: string | null;
  status: AsyncStatus;
  error: string | null;
  hasHydrated: boolean;
}

interface AuthActions {
  register: (input: RegisterInput) => Promise<boolean>;
  login: (input: LoginInput) => Promise<boolean>;
  logout: () => void;
  // Retire le compte connecté et ferme la session (les autres données sont effacées par deleteCurrentAccount).
  removeCurrentUser: () => void;
  clearError: () => void;
  setHasHydrated: (value: boolean) => void;
}

// Le hash (60 000 itérations) bloque le thread JavaScript quelques instants :
// on laisse d'abord React afficher l'état "loading" (spinner du bouton).
const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      users: {},
      currentUserId: null,
      status: 'idle',
      error: null,
      hasHydrated: false,

      register: async ({ name, email, password }) => {
        set({ status: 'loading', error: null });
        await nextFrame();
        const normalized = normalizeEmail(email);
        const exists = Object.values(get().users).some((u) => u.email === normalized);
        if (exists) {
          set({ status: 'error', error: 'Un compte existe déjà avec cet email.' });
          return false;
        }
        const salt = generateSalt();
        const user: User = {
          id: generateId(),
          name: name.trim(),
          email: normalized,
          salt,
          passwordHash: hashPassword(password, salt),
          createdAt: new Date().toISOString(),
        };
        // Immutabilité : on crée un nouvel objet "users" au lieu de modifier l'ancien.
        set((state) => ({
          users: { ...state.users, [user.id]: user },
          currentUserId: user.id,
          status: 'success',
        }));
        return true;
      },

      login: async ({ email, password }) => {
        set({ status: 'loading', error: null });
        await nextFrame();
        const normalized = normalizeEmail(email);
        const user = Object.values(get().users).find((u) => u.email === normalized);
        // Message générique : on ne révèle pas si l'email existe.
        if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
          set({ status: 'error', error: 'Identifiants incorrects.' });
          return false;
        }
        set({ currentUserId: user.id, status: 'success' });
        return true;
      },

      logout: () => set({ currentUserId: null, status: 'idle', error: null }),
      removeCurrentUser: () =>
        set((state) => ({
          users: state.currentUserId ? omitKey(state.users, state.currentUserId) : state.users,
          currentUserId: null,
          status: 'idle',
          error: null,
        })),
      clearError: () => set({ status: 'idle', error: null }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: 'auth',
      storage: createJSONStorage(() => zustandStorage),
      // On ne sauvegarde que les données : ni les fonctions, ni status / error / hasHydrated.
      partialize: (state) => ({ users: state.users, currentUserId: state.currentUserId }),
      // Appelé quand les données sont relues depuis MMKV : on peut afficher l'app.
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

// ---------- Sélecteurs ----------

type AuthStore = AuthState & AuthActions;

export const selectIsSignedIn = (state: AuthStore): boolean => state.currentUserId !== null;
export const selectCurrentUserId = (state: AuthStore): string | null => state.currentUserId;

// Renvoie l'objet User stocké (même référence tant qu'il ne change pas : pas de re-rendu inutile).
const selectCurrentUserRecord = (state: AuthStore): User | undefined =>
  state.currentUserId ? state.users[state.currentUserId] : undefined;

// Les écrans ne reçoivent jamais le hash ni le sel.
export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

export function useCurrentUser(): PublicUser | undefined {
  const user = useAuthStore(selectCurrentUserRecord);
  return user ? toPublicUser(user) : undefined;
}
