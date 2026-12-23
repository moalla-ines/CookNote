import { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { HeartOff, NotebookPen, Plus } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import type { MyRecipesStackScreenProps } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoriteIds, useFavoriteRecipes, useFavoritesStore } from '@/store/useFavoritesStore';
import { useMyRecipes } from '@/store/useMyRecipesStore';
import { IconButton } from '@/components/atoms';
import { EmptyState, RecipeCard, SegmentedControl, type Segment } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

type Tab = 'favorites' | 'mine';

export function MyRecipesScreen({ navigation }: MyRecipesStackScreenProps<'MyRecipes'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const [tab, setTab] = useState<Tab>('favorites');

  const favorites = useFavoriteRecipes();
  const mine = useMyRecipes();
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const { status, loadRecipes } = useRecipesStore(
    useShallow((s) => ({ status: s.status, loadRecipes: s.loadRecipes })),
  );

  // Les favoris ne stockent que des identifiants : il faut le catalogue pour les afficher.
  useEffect(() => {
    if (status === 'idle') void loadRecipes();
  }, [status, loadRecipes]);

  const createRecipe = () => navigation.navigate('RecipeForm');
  const segments: Segment<Tab>[] = [
    { value: 'favorites', label: `Favoris (${favorites.length})` },
    { value: 'mine', label: `Créées par moi (${mine.length})` },
  ];

  return (
    <AppLayout
      scroll={false}
      padded={false}
      header={
        <ScreenHeader
          title="Mes recettes"
          subtitle="Favoris et créations"
          right={<IconButton icon={Plus} variant="solid" accessibilityLabel="Créer une recette" onPress={createRecipe} />}
        />
      }
    >
      <FlatList
        data={tab === 'favorites' ? favorites : mine}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ marginBottom: spacing.xs }}>
            <SegmentedControl segments={segments} value={tab} onChange={setTab} />
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
            isFavorite={favoriteIds.includes(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          tab === 'favorites' ? (
            <EmptyState icon={HeartOff} title="Aucun favori pour l'instant" message="Touchez le cœur d'une recette dans Découvrir pour la retrouver ici." />
          ) : (
            <EmptyState
              icon={NotebookPen}
              title="Aucune recette créée"
              message="Notez vos propres recettes : ingrédients, étapes et nombre de personnes."
              actionLabel="Créer une recette"
              onAction={createRecipe}
            />
          )
        }
      />
    </AppLayout>
  );
}
