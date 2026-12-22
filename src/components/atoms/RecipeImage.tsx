import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { UtensilsCrossed } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { getRecipeImage } from '@/utils/recipeImages';
import { Icon } from './Icon';

export interface RecipeImageProps {
  image: string | undefined;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
}

// Affiche la photo de la recette, ou une image de remplacement si elle n'existe pas encore.
export function RecipeImage({ image, style, iconSize = 28 }: RecipeImageProps) {
  const { theme } = useTheme();
  const source = getRecipeImage(image);

  return (
    <View style={[styles.base, { backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.md }, style]}>
      {source ? (
        <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <Icon icon={UtensilsCrossed} size={iconSize} color="onPrimarySoft" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
