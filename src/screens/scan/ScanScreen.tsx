import { View } from 'react-native';
import { ScanLine, X } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { RootStackScreenProps } from '@/navigation/types';
import { Button, IconButton } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

// Écran modal : VisionCamera arrivera en semaine 3.
export function ScanScreen({ navigation }: RootStackScreenProps<'Scan'>) {
  const { theme } = useTheme();

  // Navigation imbriquée : racine → onglet Découvrir → fiche recette.
  const openScannedRecipe = (recipeId: string) =>
    navigation.navigate('Main', {
      screen: 'DiscoverTab',
      params: { screen: 'RecipeDetail', params: { recipeId } },
    });

  return (
    <AppLayout
      edges={['top', 'bottom']}
      header={
        <ScreenHeader
          title="Scanner un QR code"
          right={<IconButton icon={X} accessibilityLabel="Fermer" onPress={() => navigation.goBack()} />}
        />
      }
    >
      <EmptyState icon={ScanLine} title="Caméra à venir" message="Le scan du QR code d'une recette arrive en semaine 3." />
      <View style={{ gap: theme.spacing.sm }}>
        {/* TEMPORAIRE : simule la lecture du QR code cooknote://recipe/r-003 */}
        <Button title="Simuler un scan (Chakchouka)" variant="secondary" onPress={() => openScannedRecipe('r-003')} />
      </View>
    </AppLayout>
  );
}
