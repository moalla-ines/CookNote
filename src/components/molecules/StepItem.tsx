import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';

export interface StepItemProps {
  index: number;
  text: string;
}

export function StepItem({ index, text }: StepItemProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  return (
    <View
      style={[
        styles.row,
        {
          gap: spacing.md,
          padding: spacing.md,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: theme.radius.md,
        },
      ]}
    >
      <AppText variant="label" color="primary" style={styles.number}>
        {index}
      </AppText>
      <AppText style={styles.text}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: 1 },
  number: { minWidth: 18 },
  text: { flex: 1 },
});
