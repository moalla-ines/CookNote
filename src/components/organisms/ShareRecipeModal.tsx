import { Modal, Pressable, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { X } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { buildRecipeQr } from '@/utils/qrCode';
import { AppText, IconButton } from '@/components/atoms';

export interface ShareRecipeModalProps {
  recipe: Recipe;
  visible: boolean;
  onClose: () => void;
}

// QR code de partage : un autre téléphone le scanne depuis le Carnet pour retrouver la recette.
export function ShareRecipeModal({ recipe, visible, onClose }: ShareRecipeModalProps) {
  const { theme } = useTheme();
  const { colors, spacing, radius } = theme;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityLabel="Fermer">
        {/* Pressable intérieur : un appui sur la carte ne ferme pas la fenêtre. */}
        <Pressable style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md }]}>
          <View style={styles.header}>
            <AppText variant="subtitle" style={styles.flex}>
              Partager la recette
            </AppText>
            <IconButton icon={X} accessibilityLabel="Fermer" onPress={onClose} />
          </View>
          {/* Fond blanc fixe, même en mode sombre : un QR code doit rester contrasté pour être lu. */}
          <View style={[styles.qr, { borderRadius: radius.md, padding: spacing.md }]}>
            <QRCode value={buildRecipeQr(recipe.id)} size={220} color="#1C1814" backgroundColor="#FFFFFF" />
          </View>
          <AppText align="center" style={styles.bold}>
            {recipe.title}
          </AppText>
          <AppText variant="caption" color="textMuted" align="center">
            Scannez ce code depuis Carnet → Nouvelle entrée → Scanner un QR code.
          </AppText>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 360, alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  flex: { flex: 1 },
  qr: { backgroundColor: '#FFFFFF' },
  bold: { fontWeight: '600' },
});
