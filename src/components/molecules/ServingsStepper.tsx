import { StyleSheet, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';

export interface ServingsStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function ServingsStepper({ value, onChange, min = 1, max = 8 }: ServingsStepperProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <View
      style={[
        styles.row,
        { borderColor: colors.primary, borderRadius: theme.radius.full, backgroundColor: colors.surface },
      ]}
    >
      <IconButton
        icon={Minus}
        variant="solid"
        accessibilityLabel="Une personne de moins"
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
      />
      <AppText variant="label" align="center" style={styles.value} accessibilityLiveRegion="polite">
        {value} {value > 1 ? 'personnes' : 'personne'}
      </AppText>
      <IconButton
        icon={Plus}
        variant="solid"
        accessibilityLabel="Une personne de plus"
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, overflow: 'hidden' },
  value: { flex: 1 },
});
