import { Pressable, StyleSheet, View } from 'react-native';
import { RefreshCw } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { DIFFICULTY_LABELS, type Recipe } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Button } from '@/components/atoms/Button';
import { PhotoGradient } from '@/components/atoms/PhotoGradient';
import { RecipeImage } from '@/components/atoms/RecipeImage';

export interface DailyRecipeHeroProps {
  recipe: Recipe;
  onPress: () => void;
  onShuffle: () => void;
  shuffling?: boolean;
}

// « Recette du jour » : grande image avec dégradé, infos et bouton pour en tirer une autre.
export function DailyRecipeHero({ recipe, onPress, onShuffle, shuffling = false }: DailyRecipeHeroProps) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const meta = `${DIFFICULTY_LABELS[recipe.difficulty]} • ${recipe.durationMin} min • ${recipe.servings} pers.`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Recette du jour : ${recipe.title}`}
      onPress={onPress}
      style={[styles.base, { borderRadius: theme.radius.lg }]}
    >
      <RecipeImage image={recipe.image} category={recipe.category} style={StyleSheet.absoluteFill} iconSize={56} />
      <PhotoGradient />
      <View style={{ padding: spacing.lg, gap: spacing.sm }}>
        <AppText variant="title" style={styles.white} numberOfLines={2}>
          {recipe.title}
        </AppText>
        <AppText variant="caption" style={styles.white}>
          {meta}
        </AppText>
        <View style={styles.action}>
          <Button title="Tirer une autre recette" icon={RefreshCw} variant="secondary" size="sm" loading={shuffling} onPress={onShuffle} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { height: 270, overflow: 'hidden', justifyContent: 'flex-end' },
  white: { color: '#FFFFFF' },
  action: { alignSelf: 'flex-start', marginTop: 4 },
});
