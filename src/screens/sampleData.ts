import type { JournalEntry, Recipe } from '@/types';

// TEMPORAIRE : données d'exemple en attendant les stores Zustand.
// Ce fichier sera supprimé quand les écrans liront les stores (jamais le JSON directement).
export const sampleRecipe: Recipe = {
  id: 'r-001',
  title: 'Pâtes au thon',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 20,
  servings: 2,
  image: 'pates-thon.jpg',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Thon', quantity: 1, unit: 'boîte' },
    { name: 'Sauce tomate', quantity: 200, unit: 'ml' },
    { name: 'Oignon', quantity: 0.5, unit: 'pièce' },
  ],
  steps: [
    "Faire cuire les pâtes dans l'eau bouillante salée.",
    "Faire revenir l'oignon émincé dans une poêle.",
    'Ajouter la sauce tomate et le thon égoutté, laisser mijoter 5 min.',
    'Égoutter les pâtes et les mélanger à la sauce.',
  ],
};

export const sampleRecipes: Recipe[] = [
  sampleRecipe,
  { ...sampleRecipe, id: 'r-014', title: 'Omelette au fromage', category: 'petit-dejeuner', durationMin: 10 },
  { ...sampleRecipe, id: 'r-003', title: 'Chakchouka', difficulty: 'moyen', durationMin: 30 },
];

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
