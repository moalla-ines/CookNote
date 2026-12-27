import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { JournalEntry, JournalEntryDraft } from '@/types';
import { generateId } from '@/utils/id';
import { deletePhoto, persistIfTemporary } from '@/utils/photoStorage';
import { useAuthStore } from './useAuthStore';
import { omitKey } from '@/utils/records';
import { zustandStorage } from './storage';

// Carnet de cuisine séparé par utilisateur : { [userId]: JournalEntry[] }.
interface JournalState {
  byUser: Record<string, JournalEntry[]>;
}

interface JournalActions {
  // La photo du brouillon est temporaire : elle est copiée dans le dossier documents.
  addEntry: (draft: JournalEntryDraft) => Promise<string | null>;
  deleteEntry: (id: string) => Promise<void>;
  // Suppression du compte : efface les entrées ET leurs fichiers photo.
  clearUserData: (userId: string) => Promise<void>;
}

type JournalStore = JournalState & JournalActions;

const EMPTY: JournalEntry[] = [];

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      byUser: {},

      addEntry: async (draft) => {
        const userId = useAuthStore.getState().currentUserId;
        if (!userId) return null;
        const photo = await persistIfTemporary(draft.photo);
        const entry: JournalEntry = { ...draft, photo, id: generateId() };
        // Plus récente en premier.
        set((state) => ({ byUser: { ...state.byUser, [userId]: [entry, ...(state.byUser[userId] ?? EMPTY)] } }));
        return entry.id;
      },

      deleteEntry: async (id) => {
        const userId = useAuthStore.getState().currentUserId;
        if (!userId) return;
        const entry = get().byUser[userId]?.find((e) => e.id === id);
        set((state) => ({
          byUser: { ...state.byUser, [userId]: (state.byUser[userId] ?? EMPTY).filter((e) => e.id !== id) },
        }));
        // On supprime aussi le fichier : sinon les photos s'accumuleraient sur le téléphone.
        if (entry) await deletePhoto(entry.photo);
      },

      clearUserData: async (userId) => {
        const entries = get().byUser[userId] ?? EMPTY;
        set((state) => ({ byUser: omitKey(state.byUser, userId) }));
        await Promise.all(entries.map((entry) => deletePhoto(entry.photo)));
      },
    }),
    {
      name: 'journal',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ byUser: state.byUser }),
    },
  ),
);

// ---------- Sélecteurs et hooks dédiés ----------

const selectEntriesOf =
  (userId: string | null) =>
  (state: JournalStore): JournalEntry[] =>
    userId ? state.byUser[userId] ?? EMPTY : EMPTY;

// Valeurs dérivées : nombre d'entrées et note moyenne (arrondie à 0,1).
export const selectJournalStats =
  (userId: string | null) =>
  (state: JournalStore): { count: number; averageRating: number | null } => {
    const entries = selectEntriesOf(userId)(state);
    if (entries.length === 0) return { count: 0, averageRating: null };
    const sum = entries.reduce((total, entry) => total + entry.rating, 0);
    return { count: entries.length, averageRating: Math.round((sum / entries.length) * 10) / 10 };
  };

export function useJournalEntries(): JournalEntry[] {
  const userId = useAuthStore((s) => s.currentUserId);
  return useJournalStore(selectEntriesOf(userId));
}

export function useJournalStats(): { count: number; averageRating: number | null } {
  const userId = useAuthStore((s) => s.currentUserId);
  return useJournalStore(useShallow(selectJournalStats(userId)));
}
