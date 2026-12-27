// Copie d'un objet sans l'une de ses clés (immutabilité : l'original n'est pas modifié).
export function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}
