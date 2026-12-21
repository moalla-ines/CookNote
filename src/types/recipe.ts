// "as const" : le tableau est la source unique des valeurs autorisées.
// Le type en est déduit, et le tableau sert aussi aux gardes et aux écrans.
export const CATEGORIES = ['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack'] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

// Record<Category, string> impose un libellé pour CHAQUE catégorie.
export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snacks',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
}

// Données du formulaire : tout sauf l'id, généré à l'enregistrement.
export type RecipeDraft = Omit<Recipe, 'id'>;