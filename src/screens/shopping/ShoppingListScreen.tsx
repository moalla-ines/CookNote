import { useMemo } from 'react';
import { Alert, SectionList, StyleSheet, View } from 'react-native';
import { ListX, ShoppingBasket, Trash } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import type { AppTabScreenProps } from '@/navigation/types';
import { groupByRecipe, useShoppingItems, useShoppingProgress, useShoppingStore } from '@/store/useShoppingStore';
import { AppText, Button } from '@/components/atoms';
import { EmptyState, ShoppingItemRow } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function ShoppingListScreen({ navigation }: AppTabScreenProps<'ShoppingTab'>) {
  const { theme } = useTheme();
  const { colors, spacing, radius } = theme;

  const items = useShoppingItems();
  const { checked, total } = useShoppingProgress();
  const { toggleItem, removeChecked, clearAll } = useShoppingStore(
    useShallow((s) => ({ toggleItem: s.toggleItem, removeChecked: s.removeChecked, clearAll: s.clearAll })),
  );

  // Regroupement par recette, recalculé seulement quand la liste change.
  const sections = useMemo(() => groupByRecipe(items), [items]);

  // Action irréversible : on demande une confirmation.
  const confirmClearAll = () =>
    Alert.alert('Vider la liste ?', 'Tous les articles seront supprimés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Tout vider', style: 'destructive', onPress: clearAll },
    ]);

  return (
    <AppLayout
      scroll={false}
      padded={false}
      header={
        <ScreenHeader
          title="Liste de courses"
          subtitle={total > 0 ? `${checked} / ${total} articles achetés` : 'Regroupée par recette'}
        />
      }
    >
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={[styles.content, { paddingBottom: spacing.xl }]}
        renderSectionHeader={({ section }) => (
          <AppText variant="subtitle" style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm }}>
            {section.title}
          </AppText>
        )}
        renderItem={({ item }) => <ShoppingItemRow item={item} onToggle={() => toggleItem(item.id)} />}
        ListHeaderComponent={
          total > 0 ? (
            <View style={{ padding: spacing.lg, gap: spacing.md }}>
              {/* Barre de progression : largeur proportionnelle aux articles achetés. */}
              <View style={[styles.track, { backgroundColor: colors.surfaceAlt, borderRadius: radius.full }]}>
                <View
                  style={[
                    styles.fill,
                    { width: `${Math.round((checked / total) * 100)}%`, backgroundColor: colors.secondary, borderRadius: radius.full },
                  ]}
                />
              </View>
              <View style={[styles.actions, { gap: spacing.sm }]}>
                <Button title="Supprimer les cochés" icon={Trash} variant="secondary" size="sm" disabled={checked === 0} onPress={removeChecked} />
                <Button title="Tout vider" icon={ListX} variant="outline" size="sm" onPress={confirmClearAll} />
              </View>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon={ShoppingBasket}
            title="Votre liste est vide"
            message="Ajoutez les ingrédients d'une recette depuis sa fiche."
            actionLabel="Découvrir des recettes"
            onAction={() => navigation.navigate('DiscoverTab', { screen: 'Discover' })}
          />
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  track: { height: 8, overflow: 'hidden' },
  fill: { height: '100%' },
  actions: { flexDirection: 'row', flexWrap: 'wrap' },
});
