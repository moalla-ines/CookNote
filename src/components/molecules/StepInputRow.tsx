import { StyleSheet, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { StepRowValues } from '@/utils/validators';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { Input } from '@/components/atoms/Input';

export interface StepInputRowProps {
  index: number;
  row: StepRowValues;
  onChange: (row: StepRowValues) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export function StepInputRow({ index, row, onChange, onRemove, canRemove }: StepInputRowProps) {
  const { theme } = useTheme();
  return (
    <View style={[styles.row, { gap: theme.spacing.sm }]}>
      <AppText variant="label" color="primary" style={styles.number}>
        {index}
      </AppText>
      <Input
        style={styles.text}
        placeholder={`Étape ${index}`}
        accessibilityLabel={`Étape ${index}`}
        multiline
        value={row.text}
        onChangeText={(text) => onChange({ ...row, text })}
      />
      <IconButton icon={X} accessibilityLabel={`Supprimer l'étape ${index}`} color="textMuted" size={40} disabled={!canRemove} onPress={onRemove} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  number: { width: 18, marginTop: 14 },
  text: { flex: 1, paddingVertical: 12, textAlignVertical: 'top' },
});
