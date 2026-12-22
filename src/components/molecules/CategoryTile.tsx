import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';
import { RecipeImage } from '@/components/atoms/RecipeImage';

export interface CategoryTileProps {
  label: string;
  count: number;
  image?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

// Image plein cadre, voile sombre en bas pour garder le texte lisible.
export function CategoryTile({ label, count, image, onPress, style }: CategoryTileProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${count} recettes`}
      onPress={onPress}
      style={({ pressed }) => [styles.base, { borderRadius: theme.radius.lg, opacity: pressed ? 0.85 : 1 }, style]}
    >
      <RecipeImage image={image} style={StyleSheet.absoluteFill} iconSize={32} />
      <View style={[styles.overlay, { backgroundColor: colors.overlay, padding: spacing.md }]}>
        <AppText variant="subtitle" style={styles.white}>
          {label}
        </AppText>
        <AppText variant="caption" style={styles.white}>
          {count} recette{count > 1 ? 's' : ''}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { aspectRatio: 1.3, overflow: 'hidden', justifyContent: 'flex-end' },
  overlay: { gap: 2 },
  white: { color: '#FFFFFF' },
});
