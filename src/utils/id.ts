import QuickCrypto from 'react-native-quick-crypto';

// Identifiant unique (UUID v4) pour les comptes, articles de courses, recettes, entrées du carnet.
export function generateId(): string {
  return QuickCrypto.randomUUID();
}
