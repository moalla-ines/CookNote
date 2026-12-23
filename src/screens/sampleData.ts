import type { JournalEntry } from '@/types';

// TEMPORAIRE : entrées d'exemple du carnet, en attendant useJournalStore (semaine 3).
// Les recettes, elles, viennent maintenant du store (jamais du JSON directement).
export const sampleJournal: JournalEntry[] = [
  {
    id: 'j-1',
    recipeId: 'r-001',
    recipeTitle: 'Pâtes au thon',
    photoUri: '',
    date: '2026-12-21T12:00:00.000Z',
    rating: 5,
    comment: "Super rapide à faire après les cours ! J'ai ajouté du fromage râpé.",
  },
  {
    id: 'j-2',
    recipeId: 'r-014',
    recipeTitle: 'Omelette au fromage',
    photoUri: '',
    date: '2026-12-18T12:00:00.000Z',
    rating: 4,
    comment: 'Un classique efficace. Attention à ne pas trop cuire les œufs.',
  },
];
