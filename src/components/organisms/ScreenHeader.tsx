import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { ArrowLeft, ChefHat } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  // brand : logo CookNote en couleur principale (écran Découvrir).
  brand?: boolean;
  onBack?: () => void;
  right?: ReactNode;
}

export function ScreenHeader({ title, subtitle, brand = false, onBack, right }: ScreenHeaderProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <View
      style={[
        styles.row,
        {
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          borderBottomColor: colors.border,
        },
      ]}
    >
      {onBack ? <IconButton icon={ArrowLeft} accessibilityLabel="Retour" color="primary" onPress={onBack} /> : null}
      <View style={styles.titles}>
        <View style={[styles.titleRow, { gap: spacing.sm }]}>
          {brand ? <Icon icon={ChefHat} size={26} color="primary" /> : null}
          <AppText variant="heading" color={brand ? 'primary' : 'text'} accessibilityRole="header" numberOfLines={1}>
            {title}
          </AppText>
        </View>
        {subtitle ? (
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  titles: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
});
