import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';

export interface Segment<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
}

// Générique : T est l'union des valeurs possibles ('favorites' | 'mine'), vérifiée par TypeScript.
export function SegmentedControl<T extends string>({ segments, value, onChange }: SegmentedControlProps<T>) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.row, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: spacing.xs }]}
    >
      {segments.map((segment) => {
        const selected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(segment.value)}
            style={[
              styles.segment,
              { borderRadius: radius.sm, backgroundColor: selected ? colors.surface : 'transparent', paddingVertical: spacing.sm },
            ]}
          >
            <AppText variant="label" align="center" color={selected ? 'primary' : 'textMuted'}>
              {segment.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  segment: { flex: 1 },
});
