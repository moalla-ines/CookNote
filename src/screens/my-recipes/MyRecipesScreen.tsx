import { Plus, NotebookPen } from 'lucide-react-native';
import type { MyRecipesStackScreenProps } from '@/navigation/types';
import { IconButton } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function MyRecipesScreen({ navigation }: MyRecipesStackScreenProps<'MyRecipes'>) {
  const createRecipe = () => navigation.navigate('RecipeForm');

  return (
    <AppLayout
      header={
        <ScreenHeader
          title="Mes recettes"
          subtitle="Favoris et créations"
          right={<IconButton icon={Plus} variant="solid" accessibilityLabel="Créer une recette" onPress={createRecipe} />}
        />
      }
    >
      <EmptyState
        icon={NotebookPen}
        title="Aucune recette pour l'instant"
        message="Ajoutez des favoris depuis Découvrir ou créez votre propre recette."
        actionLabel="Créer une recette"
        onAction={createRecipe}
      />
    </AppLayout>
  );
}
