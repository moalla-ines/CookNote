import { StyleSheet, View, type ViewProps } from 'react-native';
import { cardShadow, useTheme } from '@/theme';

// Surface avec une ombre douce (bordure fine en mode sombre) : base des cartes.
export function Card({ style, ...rest }: ViewProps) {
  const { theme, mode } = useTheme();
  return (
    <View
      style={[
        styles.base,
        cardShadow(mode),
        {
          backgroundColor: theme.colors.surface,
          borderColor: mode === 'dark' ? theme.colors.border : 'transparent',
          borderRadius: theme.radius.lg,
          padding: theme.spacing.lg,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1 },
});
