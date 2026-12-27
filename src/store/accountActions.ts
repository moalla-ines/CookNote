import { useAuthStore } from './useAuthStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { usePreferencesStore } from './usePreferencesStore';
import { useRecipesStore } from './useRecipesStore';
import { useShoppingStore } from './useShoppingStore';

// Suppression du compte connecté et de TOUTES ses données (favoris, courses, recettes,
// carnet et photos, thème). Les données des autres comptes du téléphone ne sont pas touchées.
export async function deleteCurrentAccount(): Promise<void> {
  const userId = useAuthStore.getState().currentUserId;
  if (!userId) return;
  useFavoritesStore.getState().clearUserData(userId);
  useShoppingStore.getState().clearUserData(userId);
  usePreferencesStore.getState().clearUserData(userId);
  await Promise.all([
    useRecipesStore.getState().clearUserData(userId),
    useJournalStore.getState().clearUserData(userId),
  ]);
  // En dernier : la fermeture de session ramène l'utilisateur sur l'écran de connexion.
  useAuthStore.getState().removeCurrentUser();
}
