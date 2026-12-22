import type { ImageSourcePropType } from 'react-native';

// Images du catalogue : le JSON contient un nom de fichier, ce tableau fait le lien
// avec l'image embarquée. require() doit recevoir un chemin écrit en dur (Metro le résout au build).
// Ajoutez une ligne par image placée dans assets/images/recipes/, par exemple :
// 'pates-thon.jpg': require('../../assets/images/recipes/pates-thon.jpg'),
const catalogImages: Record<string, ImageSourcePropType> = {};

// Renvoie l'image d'une recette, ou null pour afficher l'image de remplacement.
// Les recettes personnelles et le carnet stockent un chemin de fichier (file://...).
export function getRecipeImage(image: string | undefined): ImageSourcePropType | null {
  if (!image) {
    return null;
  }
  if (image.startsWith('file://') || image.startsWith('content://')) {
    return { uri: image };
  }
  return catalogImages[image] ?? null;
}
