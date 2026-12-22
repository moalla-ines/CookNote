import type { Ingredient } from '@/types';

// Quantité pour "targetServings" personnes, à partir d'une recette prévue pour "baseServings".
export function scaleQuantity(quantity: number, baseServings: number, targetServings: number): number {
  if (baseServings <= 0 || targetServings <= 0) {
    return quantity;
  }
  const scaled = (quantity * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

export function scaleIngredients(ingredients: Ingredient[], baseServings: number, targetServings: number): Ingredient[] {
  return ingredients.map((ingredient) => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, baseServings, targetServings),
  }));
}

const FRACTIONS: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

// 0.5 → "½", 1.5 → "1½", 2.33 → "2,3", 200 → "200".
export function formatQuantity(quantity: number): string {
  const whole = Math.floor(quantity);
  const decimal = Math.round((quantity - whole) * 100) / 100;
  const fraction = FRACTIONS[decimal];

  if (decimal === 0) {
    return String(whole);
  }
  if (fraction !== undefined && whole < 10) {
    return whole === 0 ? fraction : `${whole}${fraction}`;
  }
  return quantity >= 10 ? String(Math.round(quantity)) : quantity.toFixed(1).replace('.', ',');
}
