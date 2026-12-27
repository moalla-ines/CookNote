// Format des QR codes CookNote : "cooknote://recipe/r-001".
const RECIPE_QR_PATTERN = /^cooknote:\/\/recipe\/([A-Za-z0-9-]+)$/;

// Renvoie l'identifiant de recette, ou null si le QR code n'est pas un code CookNote.
export function parseRecipeQr(value: string): string | null {
  const match = RECIPE_QR_PATTERN.exec(value.trim());
  return match?.[1] ?? null;
}

// Construit le contenu du QR code de partage d'une recette (format lu par parseRecipeQr).
export function buildRecipeQr(recipeId: string): string {
  return `cooknote://recipe/${recipeId}`;
}
