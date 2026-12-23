import { Pressable, StyleSheet } from 'react-native';
import { Square, SquareCheck } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';

export interface ShoppingItemRowProps {
  item: ShoppingItem;
  onToggle: () => void;
}

// Une ligne cochable : toute la ligne est cliquable, pas seulement la case.
export function ShoppingItemRow({ item, onToggle }: ShoppingItemRowProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const label = `${item.name} — ${formatQuantity(item.quantity)} ${item.unit}`;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.row,
        { gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderBottomColor: colors.border, backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Icon icon={item.checked ? SquareCheck : Square} size={24} color={item.checked ? 'secondary' : 'textMuted'} />
      <AppText color={item.checked ? 'textMuted' : 'text'} style={[styles.text, item.checked && styles.checked]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  text: { flex: 1 },
  checked: { textDecorationLine: 'line-through' },
});
