import { FlatList } from 'react-native';
import { SearchX } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS } from '@/types';
import type { DiscoverStackScreenProps } from '@/navigation/types';
import { EmptyState, RecipeCard } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { sampleRecipes } from '@/screens/sampleData';

export function CategoryScreen({ navigation, route }: DiscoverStackScreenProps<'Category'>) {
  const { theme } = useTheme();
  const { category } = route.params;
  const recipes = sampleRecipes.filter((r) => r.category === category);

  return (
    <AppLayout
      scroll={false}
      padded={false}
      header={<ScreenHeader title={CATEGORY_LABELS[category]} subtitle={`${recipes.length} recette(s)`} onBack={() => navigation.goBack()} />}
    >
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.md, flexGrow: 1 }}
        renderItem={({ item }) => (
          <RecipeCard recipe={item} onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })} />
        )}
        ListEmptyComponent={<EmptyState icon={SearchX} title="Aucune recette" message="Cette catégorie est encore vide." />}
      />
    </AppLayout>
  );
}
