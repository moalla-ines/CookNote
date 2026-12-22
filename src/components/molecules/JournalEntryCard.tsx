import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Link } from 'lucide-react-native';
import { useTheme } from '@/theme';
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
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.recipeTitle}, ${entry.rating} sur 5`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: spacing.md,
          padding: spacing.lg,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.85 : 1,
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
      {entry.photoUri ? (
        <Image source={{ uri: entry.photoUri }} style={[styles.photo, { borderRadius: theme.radius.md }]} />
      ) : (
        <RecipeImage image={undefined} style={styles.photo} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: 1 },
  info: { flex: 1 },
  photo: { width: 92, height: 92 },
});
