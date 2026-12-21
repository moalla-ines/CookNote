import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/theme';

// Surface blanche (ou brune en sombre) avec une bordure fine : base des cartes de recette.
export function Card({ style, ...rest }: ViewProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: StyleSheet.hairlineWidth * 2 },
});
