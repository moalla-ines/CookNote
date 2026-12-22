import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LoginInput, PublicUser, RegisterInput, User } from '@/types';
import { generateId, generateSalt, hashPassword, verifyPassword } from '@/utils/password';
import { normalizeEmail } from '@/utils/validators';
import { zustandStorage } from './storage';

export type AuthResult = { ok: true } | { ok: false; error: string };

interface AuthState {
  users: Record<string, User>; // clé : id de l'utilisateur
  currentUserId: string | null;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  register: (input: RegisterInput) => AuthResult;
  login: (input: LoginInput) => AuthResult;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: {},
      currentUserId: null,
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),

      register: ({ name, email, password }) => {
        const normalized = normalizeEmail(email);
        const exists = Object.values(get().users).some((u) => u.email === normalized);
        if (exists) {
          return { ok: false, error: 'Un compte existe déjà avec cet email.' };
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
        set((state) => ({ users: { ...state.users, [user.id]: user }, currentUserId: user.id }));
        return { ok: true };
      },

      login: ({ email, password }) => {
        const normalized = normalizeEmail(email);
        const user = Object.values(get().users).find((u) => u.email === normalized);
        // Même message dans les deux cas : on ne révèle pas si l'email existe.
        if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
          return { ok: false, error: 'Identifiants incorrects.' };
        }
        set({ currentUserId: user.id });
        return { ok: true };
      },

      logout: () => set({ currentUserId: null }),
    }),
    {
      name: 'auth',
      storage: createJSONStorage(() => zustandStorage),
      // On ne sauvegarde que les données, pas les fonctions ni hasHydrated.
      partialize: (state) => ({ users: state.users, currentUserId: state.currentUserId }),
      // Appelé quand les données sont relues depuis MMKV : on peut afficher l'app.
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

// ---------- Sélecteurs ----------

export const selectIsSignedIn = (state: AuthState): boolean => state.currentUserId !== null;

// Renvoie l'objet User stocké (même référence tant qu'il ne change pas : pas de re-rendu inutile).
const selectCurrentUserRecord = (state: AuthState): User | undefined =>
  state.currentUserId ? state.users[state.currentUserId] : undefined;

// Les écrans ne reçoivent jamais le hash ni le sel.
export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

export function useCurrentUser(): PublicUser | undefined {
  const user = useAuthStore(selectCurrentUserRecord);
  return user ? toPublicUser(user) : undefined;
}
