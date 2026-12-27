import { useCallback, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { ScanLine, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { useBarcodeScannerOutput, type Barcode } from 'react-native-vision-camera-barcode-scanner';
import { useTheme } from '@/theme';
import type { RootStackScreenProps } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/errors';
import { useRecipesStore } from '@/store/useRecipesStore';
import { parseRecipeQr } from '@/utils/qrCode';
import { AppText, Button, IconButton } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';

type ScanState = { status: 'scanning' } | { status: 'checking' } | { status: 'error'; message: string };

// Écran ouvert en modale : lit un QR code « cooknote://recipe/<id> » et renvoie
// l'identifiant au formulaire du carnet.
export function ScanScreen({ navigation }: RootStackScreenProps<'Scan'>) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const fetchRecipe = useRecipesStore((s) => s.fetchRecipe);
  const [state, setState] = useState<ScanState>({ status: 'scanning' });
  // Le scanner envoie plusieurs détections par seconde : on n'en traite qu'une à la fois.
  const busy = useRef(false);

  const handleValue = useCallback(
    async (value: string) => {
      if (busy.current) return;
      busy.current = true;
      setState({ status: 'checking' });

      const recipeId = parseRecipeQr(value);
      if (!recipeId) {
        setState({ status: 'error', message: "Ce QR code n'est pas un code CookNote." });
        return;
      }
      try {
        await fetchRecipe(recipeId);
        // popTo : revient à l'écran principal déjà ouvert (ferme la modale) et transmet
        // l'identifiant au formulaire du carnet, sans en créer un deuxième.
        navigation.popTo('Main', {
          screen: 'JournalTab',
          params: { screen: 'JournalEntryForm', params: { recipeId, scanId: String(Date.now()) } },
        });
      } catch (error) {
        setState({
          status: 'error',
          message:
            error instanceof RecipeNotFoundError
              ? `Aucune recette ne correspond à ce QR code (« ${recipeId} »).`
              : 'Impossible de vérifier la recette. Réessayez.',
        });
      }
    },
    [fetchRecipe, navigation],
  );

  const scannerOutput = useBarcodeScannerOutput({
    barcodeFormats: ['qr-code'],
    onBarcodeScanned: (barcodes: Barcode[]) => {
      const value = barcodes[0]?.rawValue;
      if (value) void handleValue(value);
    },
    onError: () => setState({ status: 'error', message: 'Le scanner a rencontré une erreur.' }),
  });

  const scanAgain = () => {
    busy.current = false;
    setState({ status: 'scanning' });
  };

  const closeButton = <IconButton icon={X} accessibilityLabel="Fermer" variant="soft" onPress={() => navigation.goBack()} />;

  // ---------- Permission ----------
  if (!hasPermission) {
    return (
      <SafeAreaView style={[styles.fill, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.top, { padding: theme.spacing.md }]}>{closeButton}</View>
        {canRequestPermission ? (
          <EmptyState
            icon={ScanLine}
            title="Accès à la caméra"
            message="La caméra sert à lire le QR code d'une recette."
            actionLabel="Autoriser la caméra"
            onAction={() => void requestPermission()}
          />
        ) : (
          <EmptyState
            icon={ScanLine}
            title="Caméra refusée"
            message="Autorisez la caméra dans les réglages, ou choisissez la recette dans la liste."
            actionLabel="Ouvrir les réglages"
            onAction={() => void Linking.openSettings()}
          />
        )}
      </SafeAreaView>
    );
  }

  // ---------- Aucune caméra disponible (émulateur sans caméra, appareil défectueux) ----------
  if (!device) {
    return (
      <SafeAreaView style={[styles.fill, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.top, { padding: theme.spacing.md }]}>{closeButton}</View>
        <EmptyState
          icon={ScanLine}
          title="Caméra indisponible"
          message="Aucune caméra n'a été trouvée sur cet appareil. Choisissez la recette dans la liste."
          actionLabel="Retour"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.fill, styles.black]}>
      {device ? (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          // Caméra active seulement si l'écran est visible et qu'aucun résultat n'est en cours.
          isActive={isFocused && state.status === 'scanning'}
          outputs={[scannerOutput]}
        />
      ) : null}
      <SafeAreaView style={styles.fill} pointerEvents="box-none">
        <View style={[styles.top, { padding: theme.spacing.md }]}>{closeButton}</View>
        <View style={styles.center} pointerEvents="none">
          <View style={[styles.frame, { borderColor: theme.colors.primary, borderRadius: theme.radius.lg }]} />
        </View>
        <View style={[styles.bottom, { padding: theme.spacing.xl, gap: theme.spacing.md }]}>
          {state.status === 'error' ? (
            <>
              <AppText style={styles.white} align="center" accessibilityLiveRegion="polite">
                {state.message}
              </AppText>
              <Button title="Scanner un autre code" onPress={scanAgain} />
            </>
          ) : (
            <AppText style={styles.white} align="center">
              {state.status === 'checking' ? 'Vérification…' : "Visez le QR code d'une recette CookNote"}
            </AppText>
          )}
          {/* En développement uniquement : tester sans QR code imprimé (émulateur). */}
          {__DEV__ && state.status === 'scanning' ? (
            <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
              <Button title="Test : r-003" variant="secondary" size="sm" onPress={() => void handleValue('cooknote://recipe/r-003')} />
              <Button title="Test : inconnu" variant="secondary" size="sm" onPress={() => void handleValue('cooknote://recipe/r-999')} />
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  black: { backgroundColor: '#000000' },
  top: { alignItems: 'flex-end' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 240, height: 240, borderWidth: 3 },
  bottom: { alignItems: 'center' },
  white: { color: '#FFFFFF' },
});
