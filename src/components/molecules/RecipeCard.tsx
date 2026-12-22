import { Pressable, StyleSheet, View } from 'react-native';
import { Clock, Heart } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { DIFFICULTY_LABELS, type Recipe } from '@/types';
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

// Carte horizontale : image à gauche, titre et infos à droite.
export function RecipeCard({ recipe, onPress, isFavorite = false, onToggleFavorite }: RecipeCardProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={recipe.title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.md,
          padding: spacing.sm,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <RecipeImage image={recipe.image} style={styles.image} />
      <View style={[styles.info, { gap: spacing.sm }]}>
        <AppText variant="subtitle" numberOfLines={2}>
          {recipe.title}
        </AppText>
        <View style={[styles.badges, { gap: spacing.xs }]}>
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
  image: { width: 84, height: 84 },
  info: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap' },
});
