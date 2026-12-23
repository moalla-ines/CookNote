import type { Ingredient } from './recipe';

// Un article reprend les champs d'un ingrédient, plus ce qu'il faut pour
// le regrouper par recette (SectionList) et le cocher.
export interface ShoppingItem extends Ingredient {
  id: string;
  recipeId: string;
  recipeTitle: string;
  checked: boolean;
}
