import { useState } from 'react';
import { Linking, Modal, StyleSheet, View } from 'react-native';
import { Camera as CameraIcon, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevice, useCameraPermission, usePhotoOutput } from 'react-native-vision-camera';
import { useTheme } from '@/theme';
import { AppText, Button, IconButton } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';

export interface CameraModalProps {
  visible: boolean;
  onClose: () => void;
  // Reçoit l'URI d'une photo TEMPORAIRE : à copier dans le dossier documents à l'enregistrement.
  onCapture: (temporaryUri: string) => void;
}

// Caméra plein écran dans une Modal (VisionCamera 5).
export function CameraModal({ visible, onClose, onCapture }: CameraModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      {/* On ne monte la caméra que si la Modal est visible : elle s'éteint en la fermant. */}
      {visible ? <CameraContent onClose={onClose} onCapture={onCapture} /> : null}
    </Modal>
  );
}

function CameraContent({ onClose, onCapture }: Omit<CameraModalProps, 'visible'>) {
  const { theme } = useTheme();
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const photoOutput = usePhotoOutput({ quality: 0.8 });
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const takePhoto = async () => {
    setCapturing(true);
    setError(null);
    try {
      const photo = await photoOutput.capturePhoto({ flashMode: 'off' }, {});
      const path = await photo.saveToTemporaryFileAsync();
      onCapture(`file://${path}`);
      onClose();
    } catch {
      setError('La photo a échoué. Réessayez.');
    } finally {
      setCapturing(false);
    }
  };

  // ---------- Permission ----------
  if (!hasPermission) {
    return (
      <SafeAreaView style={[styles.fill, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.close, { padding: theme.spacing.md }]}>
          <IconButton icon={X} accessibilityLabel="Fermer" onPress={onClose} />
        </View>
        {canRequestPermission ? (
          <EmptyState
            icon={CameraIcon}
            title="Accès à la caméra"
            message="CookNote utilise la caméra pour photographier vos plats."
            actionLabel="Autoriser la caméra"
            onAction={() => void requestPermission()}
          />
        ) : (
          // Refus définitif : Android ne redemande plus, il faut passer par les réglages.
          <EmptyState
            icon={CameraIcon}
            title="Caméra refusée"
            message="Autorisez la caméra dans les réglages du téléphone, ou choisissez une photo dans la galerie."
            actionLabel="Ouvrir les réglages"
            onAction={() => void Linking.openSettings()}
          />
        )}
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={[styles.fill, { backgroundColor: theme.colors.background }]}>
        <EmptyState icon={CameraIcon} title="Aucune caméra disponible" actionLabel="Fermer" onAction={onClose} />
      </SafeAreaView>
    );
  }

  // ---------- Aperçu + déclencheur ----------
  return (
    <View style={[styles.fill, styles.black]}>
      <Camera style={StyleSheet.absoluteFill} device={device} isActive outputs={[photoOutput]} onError={() => setError('La caméra a rencontré une erreur.')} />
      <SafeAreaView style={styles.fill} pointerEvents="box-none">
        <View style={[styles.close, { padding: theme.spacing.md }]}>
          <IconButton icon={X} accessibilityLabel="Fermer la caméra" variant="soft" onPress={onClose} />
        </View>
        <View style={[styles.bottom, { padding: theme.spacing.xl, gap: theme.spacing.sm }]}>
          {error ? <AppText style={styles.white}>{error}</AppText> : null}
          <Button title="Prendre la photo" icon={CameraIcon} loading={capturing} onPress={() => void takePhoto()} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  black: { backgroundColor: '#000000' },
  close: { alignItems: 'flex-end' },
  bottom: { marginTop: 'auto', alignItems: 'center' },
  white: { color: '#FFFFFF' },
});
