import { useEffect, useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { SearchX, User } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { CATEGORIES, CATEGORY_LABELS, DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from '@/types';
import type { DiscoverStackScreenProps } from '@/navigation/types';
import { useShallow } from 'zustand/react/shallow';
import { useDebounce } from '@/hooks/useDebounce';
import { CATEGORY_COVERS } from '@/utils/recipeImages';
import { applyFilters, countByCategory, useRecipesStore, type RecipeFilters } from '@/store/useRecipesStore';
import { useFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { AppText, Button, IconButton } from '@/components/atoms';
import { EmptyState, ErrorState, FilterChip, RecipeCard, RecipeCardSkeleton, RecipeTile, SearchBar } from '@/components/molecules';
import { CategoryGrid, DailyRecipeHero, ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

const DURATIONS = [15, 30, 60] as const;
const NO_FILTERS: RecipeFilters = { difficulty: null, maxDuration: null };

export function DiscoverScreen({ navigation }: DiscoverStackScreenProps<'Discover'>) {
  const { theme } = useTheme();
  const { spacing } = theme;

  // useShallow : on lit plusieurs valeurs du store en un seul abonnement ;
  // l'écran ne se re-rend que si l'une d'elles change vraiment.
  const { recipes, status, error, dailyRecipe, dailyStatus, searchResults, searchStatus, searchError } =
    useRecipesStore(
      useShallow((s) => ({
        recipes: s.recipes,
        status: s.status,
        error: s.error,
        dailyRecipe: s.dailyRecipe,
        dailyStatus: s.dailyStatus,
        searchResults: s.searchResults,
        searchStatus: s.searchStatus,
        searchError: s.searchError,
      })),
    );
  const { loadRecipes, drawDailyRecipe, search } = useRecipesStore(
    useShallow((s) => ({ loadRecipes: s.loadRecipes, drawDailyRecipe: s.drawDailyRecipe, search: s.search })),
  );

  const favoriteIds = useFavoriteIds();
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RecipeFilters>(NO_FILTERS);
  const debouncedQuery = useDebounce(query.trim(), 400);

  // Premier affichage : on charge le catalogue et la recette du jour.
  useEffect(() => {
    if (status === 'idle') void loadRecipes();
  }, [status, loadRecipes]);

  useEffect(() => {
    if (dailyStatus === 'idle') void drawDailyRecipe();
  }, [dailyStatus, drawDailyRecipe]);

  // Recherche lancée seulement quand l'utilisateur a fini de taper (debounce).
  useEffect(() => {
    if (debouncedQuery !== '') void search(debouncedQuery);
  }, [debouncedQuery, search]);

  const hasFilters = filters.difficulty !== null || filters.maxDuration !== null;
  const isSearching = debouncedQuery !== '' || hasFilters;

  // useMemo : recalculé seulement quand les données ou les filtres changent.
  const results = useMemo(
    () => applyFilters(debouncedQuery !== '' ? searchResults : recipes, filters),
    [debouncedQuery, searchResults, recipes, filters],
  );
  const counts = useMemo(() => countByCategory(recipes), [recipes]);
  const quickRecipes = useMemo(() => recipes.filter((r) => r.durationMin <= 20), [recipes]);

  const openRecipe = (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId });
  const toggleDifficulty = (difficulty: Difficulty) =>
    setFilters((f) => ({ ...f, difficulty: f.difficulty === difficulty ? null : difficulty }));
  const toggleDuration = (maxDuration: number) =>
    setFilters((f) => ({ ...f, maxDuration: f.maxDuration === maxDuration ? null : maxDuration }));

  const renderCard = (recipeId: string) => {
    const recipe = recipes.find((r) => r.id === recipeId) ?? results.find((r) => r.id === recipeId);
    return recipe ? (
      <RecipeCard
        key={recipe.id}
        recipe={recipe}
        onPress={() => openRecipe(recipe.id)}
        isFavorite={favoriteIds.includes(recipe.id)}
        onToggleFavorite={() => toggleFavorite(recipe.id)}
      />
    ) : null;
  };

  const searchHeader = (
    <View style={{ gap: spacing.md, marginBottom: spacing.xs }}>
      <SearchBar value={query} onChangeText={setQuery} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        <FilterChip label="Tout" selected={!hasFilters} onPress={() => setFilters(NO_FILTERS)} />
        {DIFFICULTIES.map((d) => (
          <FilterChip key={d} label={DIFFICULTY_LABELS[d]} selected={filters.difficulty === d} onPress={() => toggleDifficulty(d)} />
        ))}
        {DURATIONS.map((m) => (
          <FilterChip key={m} label={`≤ ${m} min`} selected={filters.maxDuration === m} onPress={() => toggleDuration(m)} />
        ))}
      </ScrollView>
    </View>
  );

  const header = (
    <ScreenHeader
      title="CookNote"
      brand
      right={<IconButton icon={User} variant="soft" accessibilityLabel="Profil" onPress={() => navigation.navigate('Profile')} />}
    />
  );

  // ---------- Chargement / erreur du catalogue ----------
  if (status === 'error' || status === 'loading' || status === 'idle') {
    return (
      <AppLayout header={header}>
        {status === 'error' ? (
          <ErrorState message={error ?? 'Impossible de charger les recettes.'} onRetry={() => void loadRecipes()} />
        ) : (
          <View style={{ gap: spacing.md }}>
            <RecipeCardSkeleton />
            <RecipeCardSkeleton />
            <RecipeCardSkeleton />
          </View>
        )}
      </AppLayout>
    );
  }

  // ---------- Mode recherche / filtres ----------
  if (isSearching) {
    const loading = debouncedQuery !== '' && searchStatus === 'loading';
    return (
      <AppLayout header={header} scroll={false} padded={false}>
        <FlatList
          data={loading ? [] : results}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          ListHeaderComponent={
            <View style={{ gap: spacing.md }}>
              {searchHeader}
              {!loading && searchStatus !== 'error' ? (
                <AppText variant="caption" color="textMuted">
                  {results.length} résultat{results.length > 1 ? 's' : ''}
                </AppText>
              ) : null}
            </View>
          }
          renderItem={({ item }) => renderCard(item.id)}
          ListEmptyComponent={
            loading ? (
              <View style={{ gap: spacing.md }}>
                <RecipeCardSkeleton />
                <RecipeCardSkeleton />
              </View>
            ) : debouncedQuery !== '' && searchStatus === 'error' ? (
              <ErrorState message={searchError ?? 'La recherche a échoué.'} onRetry={() => void search(debouncedQuery)} />
            ) : (
              <EmptyState icon={SearchX} title="Aucune recette trouvée" message="Essayez un autre mot ou retirez des filtres." />
            )
          }
        />
      </AppLayout>
    );
  }

  // ---------- Accueil : recette du jour + catégories ----------
  const listHeader = (
    <View style={{ gap: spacing.xl, marginBottom: spacing.sm }}>
      {searchHeader}
      <AppText variant="subtitle">Recette du jour</AppText>
      {dailyRecipe ? (
        <DailyRecipeHero
          recipe={dailyRecipe}
          onPress={() => openRecipe(dailyRecipe.id)}
          onShuffle={() => void drawDailyRecipe()}
          shuffling={dailyStatus === 'loading'}
        />
      ) : dailyStatus === 'error' ? (
        <Button title="Réessayer de tirer une recette" variant="secondary" onPress={() => void drawDailyRecipe()} />
      ) : (
        <RecipeCardSkeleton />
      )}
      <AppText variant="subtitle">Parcourir par catégorie</AppText>
    </View>
  );

  // Carrousel horizontal : une FlatList horizontale dans une liste verticale ne pose pas
  // de problème de défilement (axes différents).
  const listFooter = (
    <View style={{ gap: spacing.md, marginTop: spacing.md }}>
      <AppText variant="subtitle">Recettes rapides (≤ 20 min)</AppText>
      <FlatList
        horizontal
        data={quickRecipes}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        // Marges négatives : le carrousel va jusqu'aux bords de l'écran, l'ombre n'est pas coupée.
        style={{ marginHorizontal: -spacing.lg }}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.md }}
        renderItem={({ item }) => (
          <RecipeTile
            recipe={item}
            onPress={() => openRecipe(item.id)}
            isFavorite={favoriteIds.includes(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        )}
      />
    </View>
  );

  return (
    <AppLayout header={header} scroll={false} padded={false}>
      <CategoryGrid
        items={CATEGORIES.map((c) => ({ category: c, label: CATEGORY_LABELS[c], count: counts[c], image: CATEGORY_COVERS[c] }))}
        onSelect={(category) => navigation.navigate('Category', { category })}
        header={listHeader}
        footer={listFooter}
      />
    </AppLayout>
  );
}
