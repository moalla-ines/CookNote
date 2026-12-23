// Erreur levée quand un identifiant ne correspond à aucune recette (ex. QR code inconnu).
export class RecipeNotFoundError extends Error {
  readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l'identifiant « ${recipeId} ».`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

// Erreur produite par le mode « Simuler des erreurs ».
export class DataSourceError extends Error {
  constructor(message = 'Impossible de charger les données. Réessayez.') {
    super(message);
    this.name = 'DataSourceError';
  }
}
