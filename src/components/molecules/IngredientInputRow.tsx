import { StyleSheet, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { IngredientRowValues } from '@/utils/validators';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { Input } from '@/components/atoms/Input';

export interface IngredientInputRowProps {
  row: IngredientRowValues;
  error?: string;
  onChange: (row: IngredientRowValues) => void;
  onRemove: () => void;
  canRemove: boolean;
}

// Une ligne du formulaire : nom, quantité, unité, et bouton pour la supprimer.
export function IngredientInputRow({ row, error, onChange, onRemove, canRemove }: IngredientInputRowProps) {
  const { theme } = useTheme();
  const { spacing } = theme;

  return (
    <View style={{ gap: spacing.xs }}>
      <View style={[styles.row, { gap: spacing.sm }]}>
        <Input
          style={styles.name}
          placeholder="Ingrédient"
          accessibilityLabel="Nom de l'ingrédient"
          value={row.name}
          hasError={Boolean(error)}
          onChangeText={(name) => onChange({ ...row, name })}
        />
        <Input
          style={styles.quantity}
          placeholder="Qté"
          accessibilityLabel="Quantité"
          keyboardType="decimal-pad"
          value={row.quantity}
          hasError={Boolean(error)}
          onChangeText={(quantity) => onChange({ ...row, quantity })}
        />
        <Input
          style={styles.unit}
          placeholder="Unité"
          accessibilityLabel="Unité"
          autoCapitalize="none"
          value={row.unit}
          onChangeText={(unit) => onChange({ ...row, unit })}
        />
        <IconButton icon={X} accessibilityLabel="Supprimer l'ingrédient" color="textMuted" size={40} disabled={!canRemove} onPress={onRemove} />
      </View>
      {error ? (
        <AppText variant="caption" color="error">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { flex: 1 },
  quantity: { width: 64 },
  unit: { width: 72 },
});
