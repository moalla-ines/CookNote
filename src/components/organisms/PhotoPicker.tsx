import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, Images } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useTheme } from '@/theme';
import { AppText, Button, RecipeImage } from '@/components/atoms';
import { CameraModal } from './CameraModal';

export interface PhotoPickerProps {
  value: string; // "" = pas encore de photo
  onChange: (uri: string) => void;
  error?: string;
}

// Aperçu de la photo + deux sources : caméra (VisionCamera) ou galerie (image-picker).
export function PhotoPicker({ value, onChange, error }: PhotoPickerProps) {
  const { theme } = useTheme();
  const { spacing, radius } = theme;
  const [cameraOpen, setCameraOpen] = useState(false);
  const [galleryError, setGalleryError] = useState<string | null>(null);

  const pickFromGallery = async () => {
    setGalleryError(null);
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, quality: 0.8, maxWidth: 1600, maxHeight: 1600 });
    if (result.didCancel) return;
    const uri = result.assets?.[0]?.uri;
    if (result.errorCode || !uri) {
      setGalleryError("Impossible d'ouvrir la galerie.");
      return;
    }
    onChange(uri);
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <RecipeImage image={value || undefined} style={[styles.preview, { borderRadius: radius.lg }]} iconSize={40} />
      <View style={[styles.row, { gap: spacing.sm }]}>
        <View style={styles.flex}>
          <Button title="Caméra" icon={Camera} variant="secondary" fullWidth onPress={() => setCameraOpen(true)} />
        </View>
        <View style={styles.flex}>
          <Button title="Galerie" icon={Images} variant="secondary" fullWidth onPress={() => void pickFromGallery()} />
        </View>
      </View>
      {error || galleryError ? (
        <AppText variant="caption" color="error">
          {error ?? galleryError}
        </AppText>
      ) : null}
      <CameraModal visible={cameraOpen} onClose={() => setCameraOpen(false)} onCapture={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { height: 200 },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
});
