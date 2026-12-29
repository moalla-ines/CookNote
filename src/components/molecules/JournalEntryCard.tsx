import { Pressable, StyleSheet, View } from 'react-native';
import { Link } from 'lucide-react-native';
import { cardShadow, useTheme } from '@/theme';
import type { JournalEntry } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Badge } from '@/components/atoms/Badge';
import { RecipeImage } from '@/components/atoms/RecipeImage';
import { RatingStars } from './RatingStars';

export interface JournalEntryCardProps {
  entry: JournalEntry;
  onPress: () => void;
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

export function JournalEntryCard({ entry, onPress }: JournalEntryCardProps) {
  const { theme, mode } = useTheme();
  const { colors, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.recipeTitle}, ${entry.rating} sur 5`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        cardShadow(mode),
        {
          gap: spacing.md,
          padding: spacing.lg,
          backgroundColor: colors.surface,
          borderColor: mode === 'dark' ? colors.border : 'transparent',
          borderRadius: theme.radius.lg,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={[styles.info, { gap: spacing.sm }]}>
        <AppText variant="caption" color="textMuted">
          {dateFormatter.format(new Date(entry.date))}
        </AppText>
        <Badge label={entry.recipeTitle} tone="success" icon={Link} />
        <RatingStars value={entry.rating} showValue />
        {entry.comment ? (
          <AppText numberOfLines={3}>« {entry.comment} »</AppText>
        ) : null}
      </View>
      {/* La photo est dans le dossier documents : RecipeImage reconstruit son chemin complet. */}
      <RecipeImage image={entry.photo} style={styles.photo} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: 1 },
  info: { flex: 1 },
  photo: { width: 92, height: 92 },
});
