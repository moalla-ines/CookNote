import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { User } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { CATEGORIES, CATEGORY_LABELS } from '@/types';
import type { DiscoverStackScreenProps } from '@/navigation/types';
import { AppText, IconButton } from '@/components/atoms';
import { FilterChip, RecipeCard, SearchBar } from '@/components/molecules';
import { CategoryGrid, DailyRecipeHero, ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { sampleRecipe, sampleRecipes } from '@/screens/sampleData';

const FILTERS = ['Tout', 'Facile', 'Moyen', '< 20 min', '< 30 min'] as const;

export function DiscoverScreen({ navigation }: DiscoverStackScreenProps<'Discover'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Tout');
  const [favorites, setFavorites] = useState<string[]>(['r-001']);

  const openRecipe = (recipeId: string) => navigation.navigate('RecipeDetail', { recipeId });
  const toggleFavorite = (id: string) =>
    setFavorites((current) => (current.includes(id) ? current.filter((f) => f !== id) : [...current, id]));

  const header = (
    <View style={{ gap: spacing.lg, marginBottom: spacing.xs }}>
      <SearchBar value={query} onChangeText={setQuery} onFilterPress={() => undefined} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {FILTERS.map((f) => (
          <FilterChip key={f} label={f} selected={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>
      <AppText variant="subtitle">Recette du jour</AppText>
      <DailyRecipeHero recipe={sampleRecipe} onPress={() => openRecipe(sampleRecipe.id)} onShuffle={() => undefined} />
      <AppText variant="subtitle">Parcourir par catégorie</AppText>
    </View>
  );

  const footer = (
    <View style={{ gap: spacing.md }}>
      <AppText variant="subtitle">Recettes rapides</AppText>
      {sampleRecipes.map((r) => (
        <RecipeCard
          key={r.id}
          recipe={r}
          onPress={() => openRecipe(r.id)}
          isFavorite={favorites.includes(r.id)}
          onToggleFavorite={() => toggleFavorite(r.id)}
        />
      ))}
    </View>
  );

  return (
    <AppLayout
      scroll={false}
      padded={false}
      header={
        <ScreenHeader
          title="CookNote"
          brand
          right={<IconButton icon={User} variant="soft" accessibilityLabel="Profil" onPress={() => navigation.navigate('Profile')} />}
        />
      }
    >
      <CategoryGrid
        items={CATEGORIES.map((c) => ({ category: c, label: CATEGORY_LABELS[c], count: 4 }))}
        onSelect={(category) => navigation.navigate('Category', { category })}
        header={header}
        footer={footer}
      />
    </AppLayout>
  );
}
