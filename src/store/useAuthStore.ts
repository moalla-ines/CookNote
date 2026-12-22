import { create } from 'zustand';

// TEMPORAIRE (branche navigation) : session de démonstration, non sauvegardée.
// Dans feature/auth, ce store gérera les comptes, le hash du mot de passe et MMKV.
interface AuthState {
  isSignedIn: boolean;
  signInDemo: () => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  isSignedIn: false,
  signInDemo: () => set({ isSignedIn: true }),
  signOut: () => set({ isSignedIn: false }),
}));
