import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from './AppText';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

// Fond pastel plein + texte foncé de la même famille : lisible dans les deux modes.
export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  const look = {
    neutral: { bg: colors.surfaceAlt, fg: colors.textMuted },
    primary: { bg: colors.primarySoft, fg: colors.onPrimarySoft },
    success: { bg: colors.secondarySoft, fg: colors.onSecondarySoft },
    warning: { bg: colors.warningSoft, fg: colors.onWarningSoft },
    error: { bg: colors.errorSoft, fg: colors.onErrorSoft },
  }[tone];

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: look.bg, borderRadius: theme.radius.full, paddingHorizontal: theme.spacing.sm + 2 },
      ]}
    >
      <AppText variant="caption" style={{ color: look.fg, fontWeight: '600' }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: 'flex-start', paddingVertical: 3 },
});
