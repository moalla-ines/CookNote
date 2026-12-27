import type { ImageSourcePropType } from 'react-native';
import type { Category } from '@/types';
import { isStoredPhoto, toPhotoUri } from './photoStorage';

// Images du catalogue : le JSON contient un nom de fichier, ce tableau fait le lien
// avec l'image embarquée dans l'app. require() doit recevoir un chemin écrit en dur :
// Metro l'inclut dans l'application au moment du build (aucun appel réseau).
// Les recettes absentes de ce tableau affichent l'image de remplacement.
const catalogImages: Record<string, ImageSourcePropType> = {
  'chakchouka.jpg': require('../../assets/images/recipes/chakchouka.jpg'),
  'crepes.jpg': require('../../assets/images/recipes/crepes.jpg'),
  'croque-monsieur.jpg': require('../../assets/images/recipes/croque-monsieur.jpg'),
  'gratin.jpg': require('../../assets/images/recipes/gratin.jpg'),
  'mousse-chocolat.jpg': require('../../assets/images/recipes/mousse-chocolat.jpg'),
  'omelette.jpg': require('../../assets/images/recipes/omelette.jpg'),
  'pancakes.jpg': require('../../assets/images/recipes/pancakes.jpg'),
  'pates-thon.jpg': require('../../assets/images/recipes/pates-thon.jpg'),
  'riz-saute.jpg': require('../../assets/images/recipes/riz-saute.jpg'),
  'salade-lentilles.jpg': require('../../assets/images/recipes/salade-lentilles.jpg'),
  'salade-tunisienne.jpg': require('../../assets/images/recipes/salade-tunisienne.jpg'),
  'soupe-legumes.jpg': require('../../assets/images/recipes/soupe-legumes.jpg'),
};

// Photo de couverture de chaque tuile de catégorie (Découvrir).
// Record<Category, ...> : TypeScript signale l'oubli si on ajoute une catégorie.
export const CATEGORY_COVERS: Record<Category, string> = {
  entree: 'salade-tunisienne.jpg',
  plat: 'pates-thon.jpg',
  dessert: 'mousse-chocolat.jpg',
  'petit-dejeuner': 'pancakes.jpg',
  snack: 'croque-monsieur.jpg',
};

// Renvoie l'image à afficher, ou null pour l'image de remplacement :
// - "photos/abc.jpg" : photo copiée dans le dossier documents (recette perso, carnet) ;
// - "file://…" : photo temporaire qui vient d'être prise (aperçu dans un formulaire) ;
// - "pates-thon.jpg" : image du catalogue embarquée dans l'app.
export function getRecipeImage(image: string | undefined): ImageSourcePropType | null {
  if (!image) {
    return null;
  }
  if (isStoredPhoto(image)) {
    return { uri: toPhotoUri(image) };
  }
  if (image.startsWith('file://') || image.startsWith('content://')) {
    return { uri: image };
  }
  return catalogImages[image] ?? null;
}
