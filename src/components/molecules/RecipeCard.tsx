import { Pressable, StyleSheet, View } from 'react-native';
import { Clock, Heart } from 'lucide-react-native';
import { cardShadow, useTheme } from '@/theme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Recipe } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { IconButton } from '@/components/atoms/IconButton';
import { RecipeImage } from '@/components/atoms/RecipeImage';
import { difficultyTone } from './difficultyTone';

export interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

// Carte horizontale : grande image arrondie à gauche, catégorie, titre et infos à droite.
export function RecipeCard({ recipe, onPress, isFavorite = false, onToggleFavorite }: RecipeCardProps) {
  const { theme, mode } = useTheme();
  const { colors, spacing, radius } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={recipe.title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        cardShadow(mode),
        {
          gap: spacing.md,
          padding: spacing.sm,
          backgroundColor: colors.surface,
          borderColor: mode === 'dark' ? colors.border : 'transparent',
          borderRadius: radius.lg,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <RecipeImage image={recipe.image} category={recipe.category} style={[styles.image, { borderRadius: radius.md }]} iconSize={30} />
      <View style={[styles.info, { gap: spacing.xs }]}>
        <AppText variant="caption" color="primary" style={styles.category}>
          {CATEGORY_LABELS[recipe.category]}
        </AppText>
        <AppText variant="subtitle" numberOfLines={2}>
          {recipe.title}
        </AppText>
        <View style={[styles.badges, { gap: spacing.xs, marginTop: spacing.xs }]}>
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone={difficultyTone[recipe.difficulty]} />
          <Badge label={`${recipe.durationMin} min`} icon={Clock} />
        </View>
      </View>
      {onToggleFavorite ? (
        <IconButton
          icon={Heart}
          accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          color={isFavorite ? 'primary' : 'textMuted'}
          filled={isFavorite}
          size={40}
          onPress={onToggleFavorite}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  image: { width: 96, height: 96 },
  info: { flex: 1 },
  category: { fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, fontSize: 11 },
  badges: { flexDirection: 'row', flexWrap: 'wrap' },
});
