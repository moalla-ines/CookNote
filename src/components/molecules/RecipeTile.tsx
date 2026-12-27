import { Pressable, StyleSheet, View } from 'react-native';
import { Clock, Heart } from 'lucide-react-native';
import { cardShadow, useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { RecipeImage } from '@/components/atoms/RecipeImage';

export interface RecipeTileProps {
  recipe: Recipe;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  width?: number;
}

// Carte verticale pour les carrousels horizontaux : grande photo, titre et durée en dessous.
export function RecipeTile({ recipe, onPress, isFavorite = false, onToggleFavorite, width = 170 }: RecipeTileProps) {
  const { theme, mode } = useTheme();
  const { colors, spacing, radius } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={recipe.title}
      onPress={onPress}
      style={({ pressed }) => [
        cardShadow(mode),
        {
          width,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: mode === 'dark' ? 1 : 0,
          borderColor: colors.border,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View>
        <RecipeImage
          image={recipe.image}
          category={recipe.category}
          style={[styles.image, { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }]}
          iconSize={40}
        />
        {onToggleFavorite ? (
          <View style={[styles.heart, { backgroundColor: colors.surface, borderRadius: radius.full }]}>
            <IconButton
              icon={Heart}
              accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              color={isFavorite ? 'primary' : 'textMuted'}
              filled={isFavorite}
              size={34}
              onPress={onToggleFavorite}
            />
          </View>
        ) : null}
      </View>
      <View style={{ padding: spacing.md, gap: spacing.xs }}>
        <AppText variant="label" numberOfLines={2} style={styles.title}>
          {recipe.title}
        </AppText>
        <View style={[styles.meta, { gap: spacing.xs }]}>
          <Icon icon={Clock} size={14} color="textMuted" />
          <AppText variant="caption" color="textMuted">
            {recipe.durationMin} min
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  image: { height: 130 },
  heart: { position: 'absolute', top: 8, right: 8, overflow: 'hidden' },
  title: { minHeight: 40 },
  meta: { flexDirection: 'row', alignItems: 'center' },
});
