import { useEffect } from 'react';
import { FlatList } from 'react-native';
import { SearchX } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS } from '@/types';
import type { DiscoverStackScreenProps } from '@/navigation/types';
import { selectRecipesByCategory, useRecipeStore } from '@/store/useRecipeStore';
import { useFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { EmptyState, ErrorState, RecipeCard, RecipeCardSkeleton } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function CategoryScreen({ navigation, route }: DiscoverStackScreenProps<'Category'>) {
  const { theme } = useTheme();
  const { category } = route.params;

  // useShallow : filter() renvoie un nouveau tableau à chaque appel ;
  // sans lui, l'écran se re-rendrait en boucle.
  const recipes = useRecipeStore(useShallow(selectRecipesByCategory(category)));
  const status = useRecipeStore((s) => s.status);
  const error = useRecipeStore((s) => s.error);
  const loadRecipes = useRecipeStore((s) => s.loadRecipes);
  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  useEffect(() => {
    if (status === 'idle') void loadRecipes();
  }, [status, loadRecipes]);

  return (
    <AppLayout
      scroll={false}
      padded={false}
      header={
        <ScreenHeader
          title={CATEGORY_LABELS[category]}
          subtitle={status === 'success' ? `${recipes.length} recette${recipes.length > 1 ? 's' : ''}` : undefined}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <FlatList
        data={status === 'success' ? recipes : []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.md, flexGrow: 1 }}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
            isFavorite={favoriteIds.includes(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          status === 'error' ? (
            <ErrorState message={error ?? 'Impossible de charger les recettes.'} onRetry={() => void loadRecipes()} />
          ) : status === 'success' ? (
            <EmptyState icon={SearchX} title="Aucune recette" message="Cette catégorie est encore vide." />
          ) : (
            <RecipeCardSkeleton />
          )
        }
      />
    </AppLayout>
  );
}
