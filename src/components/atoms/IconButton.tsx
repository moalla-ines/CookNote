import { Pressable, StyleSheet } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorPalette } from '@/theme';
import { Icon } from './Icon';

export type IconButtonVariant = 'plain' | 'soft' | 'outline' | 'solid';

export interface IconButtonProps {
  icon: LucideIcon;
  onPress?: () => void;
  // Obligatoire : un bouton sans texte doit être décrit pour le lecteur d'écran.
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: number;
  color?: keyof ColorPalette;
  filled?: boolean;
  disabled?: boolean;
}

export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = 'plain',
  size = 44,
  color,
  filled = false,
  disabled = false,
}: IconButtonProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  const looks: Record<IconButtonVariant, { bg: string; border: string; fg: keyof ColorPalette }> = {
    plain: { bg: 'transparent', border: 'transparent', fg: color ?? 'text' },
    soft: { bg: colors.primarySoft, border: colors.primarySoft, fg: color ?? 'onPrimarySoft' },
    outline: { bg: colors.surface, border: colors.border, fg: color ?? 'primary' },
    solid: { bg: colors.primary, border: colors.primary, fg: color ?? 'onPrimary' },
  };
  const look = looks[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: theme.radius.full,
          backgroundColor: look.bg,
          borderColor: look.border,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <Icon icon={icon} size={Math.round(size * 0.48)} color={look.fg} filled={filled} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
