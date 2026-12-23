import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';

// Forme grise de la carte pendant le chargement : l'écran ne « saute » pas à l'arrivée des données.
export function RecipeCardSkeleton() {
  const { theme } = useTheme();
  const { colors, spacing, radius } = theme;
  const block = { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm };

  return (
    <View
      accessibilityLabel="Chargement"
      style={[
        styles.row,
        { gap: spacing.md, padding: spacing.sm, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface },
      ]}
    >
      <View style={[block, styles.image, { borderRadius: radius.md }]} />
      <View style={[styles.info, { gap: spacing.sm }]}>
        <View style={[block, { height: 18, width: '70%' }]} />
        <View style={[block, { height: 14, width: '45%' }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  image: { width: 84, height: 84 },
  info: { flex: 1 },
});
