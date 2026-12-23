export const RATINGS = [1, 2, 3, 4, 5] as const;
export type Rating = (typeof RATINGS)[number];

export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string; // chemin dans le dossier documents de l'app
  date: string; // date ISO
  rating: Rating;
  comment: string;
}

export type JournalEntryDraft = Omit<JournalEntry, 'id'>;
