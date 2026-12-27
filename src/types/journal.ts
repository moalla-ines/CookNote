export const RATINGS = [1, 2, 3, 4, 5] as const;
export type Rating = (typeof RATINGS)[number];

export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  // Chemin de la photo dans le dossier documents de l'app (ex. "photos/3f2a….jpg").
  // On stocke un chemin relatif : le dossier de l'app peut changer après une mise à jour.
  photo: string;
  date: string; // date ISO
  rating: Rating;
  comment: string;
}

export type JournalEntryDraft = Omit<JournalEntry, 'id'>;
