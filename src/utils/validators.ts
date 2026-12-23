import type { Category, Difficulty, LoginInput, RecipeDraft, RegisterInput } from '@/types';

export const PASSWORD_MIN_LENGTH = 8;

// Champ → message d'erreur. Un objet vide signifie que le formulaire est valide.
export type FormErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (value === '') return "L'email est obligatoire.";
  if (!EMAIL_PATTERN.test(value)) return "L'email n'est pas valide.";
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (password === '') return 'Le mot de passe est obligatoire.';
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  return undefined;
}

export type RegisterForm = RegisterInput & { confirmPassword: string };

export function validateRegister(form: RegisterForm): FormErrors<RegisterForm> {
  const errors: FormErrors<RegisterForm> = {};
  if (form.name.trim().length < 2) errors.name = 'Le nom doit contenir au moins 2 caractères.';
  const email = validateEmail(form.email);
  if (email) errors.email = email;
  const password = validatePassword(form.password);
  if (password) errors.password = password;
  if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
  }
  return errors;
}

export function validateLogin(form: LoginInput): FormErrors<LoginInput> {
  const errors: FormErrors<LoginInput> = {};
  const email = validateEmail(form.email);
  if (email) errors.email = email;
  if (form.password === '') errors.password = 'Le mot de passe est obligatoire.';
  return errors;
}

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}

// ---------- Formulaire de recette ----------

// Dans un formulaire, tout est saisi comme du texte : on convertit seulement à l'enregistrement.
// "key" identifie une ligne de façon stable pour React, même quand on en supprime une au milieu.
export interface IngredientRowValues {
  key: string;
  name: string;
  quantity: string;
  unit: string;
}

export interface StepRowValues {
  key: string;
  text: string;
}

export interface RecipeFormValues {
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: string;
  servings: string;
  image: string;
  ingredients: IngredientRowValues[];
  steps: StepRowValues[];
}

export interface RecipeFormErrors {
  title?: string;
  durationMin?: string;
  servings?: string;
  ingredients?: string;
  steps?: string;
  // Erreur propre à une ligne d'ingrédient, par clé de ligne.
  ingredientRows: Record<string, string>;
}

// Accepte "1,5" comme "1.5" (clavier français).
export function parseNumber(text: string): number {
  const value = text.trim().replace(',', '.');
  return value === '' ? Number.NaN : Number(value);
}

export function validateRecipeForm(values: RecipeFormValues): RecipeFormErrors {
  const errors: RecipeFormErrors = { ingredientRows: {} };

  if (values.title.trim().length < 3) errors.title = 'Le titre doit contenir au moins 3 caractères.';

  const duration = parseNumber(values.durationMin);
  if (!Number.isInteger(duration) || duration <= 0) errors.durationMin = 'Durée en minutes (nombre entier > 0).';

  const servings = parseNumber(values.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 8) errors.servings = 'Entre 1 et 8 personnes.';

  const filledIngredients = values.ingredients.filter((row) => row.name.trim() !== '' || row.quantity.trim() !== '');
  if (filledIngredients.length === 0) errors.ingredients = 'Ajoutez au moins un ingrédient.';
  for (const row of filledIngredients) {
    const quantity = parseNumber(row.quantity);
    if (row.name.trim() === '') errors.ingredientRows[row.key] = 'Nom obligatoire.';
    else if (!Number.isFinite(quantity) || quantity <= 0) errors.ingredientRows[row.key] = 'Quantité numérique > 0.';
  }

  if (!values.steps.some((step) => step.text.trim() !== '')) errors.steps = 'Ajoutez au moins une étape.';

  return errors;
}

export function hasRecipeErrors(errors: RecipeFormErrors): boolean {
  const { ingredientRows, ...fields } = errors;
  return Object.values(fields).some(Boolean) || Object.keys(ingredientRows).length > 0;
}

// Formulaire valide → données propres pour le store (lignes vides retirées, nombres convertis).
export function toRecipeDraft(values: RecipeFormValues): RecipeDraft {
  return {
    title: values.title.trim(),
    category: values.category,
    difficulty: values.difficulty,
    durationMin: parseNumber(values.durationMin),
    servings: parseNumber(values.servings),
    image: values.image,
    ingredients: values.ingredients
      .filter((row) => row.name.trim() !== '')
      .map((row) => ({ name: row.name.trim(), quantity: parseNumber(row.quantity), unit: row.unit.trim() })),
    steps: values.steps.map((step) => step.text.trim()).filter((text) => text !== ''),
  };
}
