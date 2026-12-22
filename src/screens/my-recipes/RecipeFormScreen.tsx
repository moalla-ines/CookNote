import { Construction } from 'lucide-react-native';
import type { MyRecipesStackScreenProps } from '@/navigation/types';
import { EmptyState } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function RecipeFormScreen({ navigation, route }: MyRecipesStackScreenProps<'RecipeForm'>) {
  const isEdit = route.params?.recipeId !== undefined;
  return (
    <AppLayout header={<ScreenHeader title={isEdit ? 'Modifier la recette' : 'Nouvelle recette'} onBack={() => navigation.goBack()} />}>
      <EmptyState icon={Construction} title="Formulaire à venir" message="Titre, ingrédients, étapes et photo : semaine 2." />
    </AppLayout>
  );
}
