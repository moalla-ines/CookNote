// Les listes "as const" sont la source unique des valeurs autorisées :
// le type est déduit du tableau, et le tableau sert aussi aux gardes de type et aux écrans.
export const CATEGORIES = ['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack'] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

// Record<Category, string> oblige à donner un libellé pour CHAQUE catégorie :
// si on ajoute une catégorie, TypeScript signale ici l'oubli.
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

// Données du formulaire de création : tout sauf l'id, généré à l'enregistrement.
export type RecipeDraft = Omit<Recipe, 'id'>;
