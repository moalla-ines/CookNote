import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme, type ColorPalette } from '@/theme';
import type { Category } from '@/types';
import { getRecipeImage } from '@/utils/recipeImages';

export interface RecipeImageProps {
  image: string | undefined;
  // Sert à choisir l'illustration de remplacement quand la recette n'a pas de photo.
  category?: Category;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
}

// Remplacement : un emoji et une couleur douce par catégorie, au lieu d'une icône grise.
const FALLBACK: Record<Category, { emoji: string; tint: keyof ColorPalette }> = {
  entree: { emoji: '🥗', tint: 'secondarySoft' },
  plat: { emoji: '🍲', tint: 'primarySoft' },
  dessert: { emoji: '🍰', tint: 'errorSoft' },
  'petit-dejeuner': { emoji: '🥞', tint: 'warningSoft' },
  snack: { emoji: '🥪', tint: 'surfaceAlt' },
};

// Affiche la photo de la recette, ou l'illustration de sa catégorie si elle n'en a pas.
export function RecipeImage({ image, category, style, iconSize = 32 }: RecipeImageProps) {
  const { theme } = useTheme();
  const source = getRecipeImage(image);
  const fallback = category ? FALLBACK[category] : { emoji: '🍽️', tint: 'primarySoft' as const };

  return (
    <View style={[styles.base, { backgroundColor: theme.colors[fallback.tint], borderRadius: theme.radius.md }, style]}>
      {source ? (
        <Image source={source} style={styles.photo} resizeMode="cover" fadeDuration={150} />
      ) : (
        <Text style={{ fontSize: iconSize * 1.3 }} accessibilityElementsHidden importantForAccessibility="no">
          {fallback.emoji}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  // Largeur et hauteur explicites : sur Android, une image require() reçoit sinon la taille
  // du fichier (600 × 600) et seul son coin haut-gauche apparaît dans le cadre.
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
