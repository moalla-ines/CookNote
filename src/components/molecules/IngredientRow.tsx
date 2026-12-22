import { StyleSheet, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { Ingredient } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';

export interface IngredientRowProps {
  ingredient: Ingredient;
}

export function IngredientRow({ ingredient }: IngredientRowProps) {
  const { theme } = useTheme();
  return (
    <View style={[styles.row, { gap: theme.spacing.sm, paddingVertical: theme.spacing.xs }]}>
      <Icon icon={Check} size={18} color="secondary" />
      <AppText style={styles.text}>
        {ingredient.name}
        <AppText color="textMuted"> — {formatQuantity(ingredient.quantity)} {ingredient.unit}</AppText>
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
});
