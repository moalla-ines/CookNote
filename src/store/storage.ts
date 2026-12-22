import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

// Une seule instance MMKV pour toute l'app. MMKV est synchrone et très rapide :
// les stores sont rechargés dès leur création, sans attendre.
export const storage = createMMKV({ id: 'cooknote' });

// Adaptateur : le middleware "persist" de Zustand attend getItem / setItem / removeItem.
// C'est le seul fichier qui touche directement à MMKV.
export const zustandStorage: StateStorage = {
  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => {
    storage.remove(name);
  },
};
