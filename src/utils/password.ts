import QuickCrypto from 'react-native-quick-crypto';

// PBKDF2 : on applique SHA-256 des dizaines de milliers de fois.
// Vérifier un mot de passe reste rapide, mais tester des millions de mots de passe devient très lent.
const ITERATIONS = 60_000;
const KEY_LENGTH = 32;
const DIGEST = 'sha256';

// Sel aléatoire, différent pour chaque compte : deux mots de passe identiques
// donnent deux hash différents, et les tables de hash précalculés ne servent à rien.
export function generateSalt(): string {
  return QuickCrypto.randomBytes(16).toString('hex');
}

export function hashPassword(password: string, salt: string): string {
  return QuickCrypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString('hex');
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  return constantTimeEqual(hashPassword(password, salt), expectedHash);
}

// Comparaison en temps constant : on parcourt toujours toute la chaîne,
// la durée ne révèle donc pas à quel caractère les deux hash diffèrent.
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i += 1) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return difference === 0;
}

export function generateId(): string {
  return QuickCrypto.randomUUID();
}
