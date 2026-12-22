import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BookOpen, Compass, UtensilsCrossed, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppText, Icon } from '@/components/atoms';
import { DiscoverPreview } from './DiscoverPreview';
import { JournalPreview } from './JournalPreview';
import { RecipeDetailPreview } from './RecipeDetailPreview';

// Barre d'onglets TEMPORAIRE pour l'aperçu : la vraie viendra de React Navigation,
// avec le même style.
const TABS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: 'discover', label: 'Découvrir', icon: Compass },
  { key: 'detail', label: 'Détail', icon: UtensilsCrossed },
  { key: 'journal', label: 'Carnet', icon: BookOpen },
];

export function PreviewTabs() {
  const { theme } = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('discover');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={styles.root}>
        {tab === 'discover' ? <DiscoverPreview /> : tab === 'detail' ? <RecipeDetailPreview /> : <JournalPreview />}
      </View>
      <View
        style={[
          styles.bar,
          { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: insets.bottom + 6 },
        ]}
      >
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <Pressable
              key={t.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(t.key)}
              style={styles.tab}
            >
              <Icon icon={t.icon} size={22} color={active ? 'primary' : 'textMuted'} />
              <AppText variant="caption" color={active ? 'primary' : 'textMuted'} style={{ fontWeight: active ? '600' : '400' }}>
                {t.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
});
