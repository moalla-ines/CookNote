import type { Ingredient } from './recipe';

// Un article = un ingrédient + de quoi le regrouper par recette et le cocher.
export interface ShoppingItem extends Ingredient {
  id: string;
  recipeId: string;
  recipeTitle: string;
  checked: boolean;
}