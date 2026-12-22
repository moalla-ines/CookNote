import { ShoppingBasket } from 'lucide-react-native';
import type { MainTabScreenProps } from '@/navigation/types';
import { EmptyState } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function ShoppingListScreen({ navigation }: MainTabScreenProps<'ShoppingTab'>) {
  return (
    <AppLayout header={<ScreenHeader title="Liste de courses" subtitle="Regroupée par recette" />}>
      <EmptyState
        icon={ShoppingBasket}
        title="Votre liste est vide"
        message="Ajoutez les ingrédients d'une recette depuis sa fiche."
        actionLabel="Découvrir des recettes"
        onAction={() => navigation.navigate('DiscoverTab', { screen: 'Discover' })}
      />
    </AppLayout>
  );
}
