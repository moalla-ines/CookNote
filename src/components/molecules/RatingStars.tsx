import { Pressable, StyleSheet, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { RATINGS, type Rating } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';

export interface RatingStarsProps {
  value: number;
  size?: number;
  showValue?: boolean;
  // Si fourni, les étoiles deviennent cliquables (formulaire du carnet).
  onChange?: (rating: Rating) => void;
}

export function RatingStars({ value, size = 18, showValue = false, onChange }: RatingStarsProps) {
  const { theme } = useTheme();
  const rounded = Math.round(value);

  return (
    <View style={[styles.row, { gap: theme.spacing.xs }]} accessibilityLabel={`Note : ${rounded} sur 5`}>
      {RATINGS.map((star) => {
        const active = star <= rounded;
        const icon = <Icon icon={Star} size={size} color={active ? 'star' : 'border'} filled={active} />;
        return onChange ? (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={`Noter ${star} sur 5`}
            hitSlop={4}
            onPress={() => onChange(star)}
          >
            {icon}
          </Pressable>
        ) : (
          <View key={star}>{icon}</View>
        );
      })}
      {showValue ? (
        <AppText variant="caption" color="textMuted" style={{ marginLeft: theme.spacing.xs }}>
          ({rounded}/5)
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
