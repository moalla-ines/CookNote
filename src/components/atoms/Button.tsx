import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorPalette } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

// primary : action principale (une seule par écran) ; secondary : pastel ;
// outline : bordure de la couleur principale ; ghost : simple texte.
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'md' | 'sm';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  fullWidth = false,
  disabled,
  ...rest
}: ButtonProps) {
  const { theme } = useTheme();
  const { colors } = theme;
  const isDisabled = disabled === true || loading;

  const looks: Record<ButtonVariant, { bg: string; border: string; fg: keyof ColorPalette }> = {
    primary: { bg: colors.primary, border: colors.primary, fg: 'onPrimary' },
    secondary: { bg: colors.primarySoft, border: colors.primarySoft, fg: 'onPrimarySoft' },
    outline: { bg: 'transparent', border: colors.primary, fg: 'primary' },
    ghost: { bg: 'transparent', border: 'transparent', fg: 'primary' },
  };
  const look = looks[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: size === 'md' ? 50 : 38,
          backgroundColor: look.bg,
          borderColor: look.border,
          borderRadius: theme.radius.full,
          paddingHorizontal: size === 'md' ? theme.spacing.lg : theme.spacing.md,
          opacity: isDisabled ? 0.45 : pressed ? 0.8 : 1,
        },
        fullWidth && styles.fullWidth,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={colors[look.fg]} />
      ) : (
        <View style={[styles.content, { gap: theme.spacing.sm }]}>
          {icon ? <Icon icon={icon} size={size === 'md' ? 20 : 16} color={look.fg} /> : null}
          <AppText variant={size === 'md' ? 'label' : 'caption'} color={look.fg} style={styles.bold}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flexDirection: 'row', alignItems: 'center' },
  bold: { fontWeight: '600' },
  fullWidth: { alignSelf: 'stretch' },
});
