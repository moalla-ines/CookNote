import { StyleSheet, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorPalette } from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: LucideIcon;
}

// Fond pastel plein + texte foncé de la même famille : lisible dans les deux modes.
export function Badge({ label, tone = 'neutral', icon }: BadgeProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  const looks: Record<BadgeTone, { bg: string; fg: keyof ColorPalette }> = {
    neutral: { bg: colors.surfaceAlt, fg: 'textMuted' },
    primary: { bg: colors.primarySoft, fg: 'onPrimarySoft' },
    success: { bg: colors.secondarySoft, fg: 'onSecondarySoft' },
    warning: { bg: colors.warningSoft, fg: 'onWarningSoft' },
    error: { bg: colors.errorSoft, fg: 'onErrorSoft' },
  };
  const look = looks[tone];

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: look.bg,
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.sm + 2,
          gap: theme.spacing.xs,
        },
      ]}
    >
      {icon ? <Icon icon={icon} size={14} color={look.fg} /> : null}
      <AppText variant="caption" color={look.fg} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  label: { fontWeight: '600' },
});
