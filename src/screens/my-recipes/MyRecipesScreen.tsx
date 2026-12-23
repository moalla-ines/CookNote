import { useEffect } from 'react';
import { FlatList } from 'react-native';
import { HeartOff, Plus } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import type { MyRecipesStackScreenProps } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoriteRecipes, useFavoritesStore } from '@/store/useFavoritesStore';
import { AppText, IconButton } from '@/components/atoms';
import { EmptyState, RecipeCard } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function MyRecipesScreen({ navigation }: MyRecipesStackScreenProps<'MyRecipes'>) {
  const { theme } = useTheme();
  const favorites = useFavoriteRecipes();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const { status, loadRecipes } = useRecipesStore(
    useShallow((s) => ({ status: s.status, loadRecipes: s.loadRecipes })),
  );
  const createRecipe = () => navigation.navigate('RecipeForm');

  // Les favoris ne stockent que des identifiants : il faut le catalogue pour les afficher.
  useEffect(() => {
    if (status === 'idle') void loadRecipes();
  }, [status, loadRecipes]);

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
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.md, flexGrow: 1 }}
        ListHeaderComponent={favorites.length > 0 ? <AppText variant="subtitle">Mes favoris ({favorites.length})</AppText> : undefined}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
            isFavorite
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={HeartOff}
            title="Aucun favori pour l'instant"
            message="Touchez le cœur d'une recette dans Découvrir pour la retrouver ici."
            actionLabel="Créer une recette"
            onAction={createRecipe}
          />
        }
      />
    </AppLayout>
  );
}
