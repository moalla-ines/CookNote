import { DocumentDirectoryPath, copyFile, exists, mkdir, unlink } from '@dr.pogodin/react-native-fs';
import { generateId } from './id';

// Les photos de la caméra et de la galerie sont d'abord dans un dossier TEMPORAIRE,
// que le système peut vider à tout moment. On les copie dans le dossier documents
// de l'app : elles s'affichent donc encore après un redémarrage.
const PHOTO_FOLDER = 'photos';

export const isStoredPhoto = (value: string): boolean => value.startsWith(`${PHOTO_FOLDER}/`);

// "photos/abc.jpg" → "file:///data/user/0/com.cooknote/files/photos/abc.jpg"
export function toPhotoUri(storedPath: string): string {
  return `file://${DocumentDirectoryPath}/${storedPath}`;
}

// Copie une photo temporaire et renvoie son chemin relatif, à enregistrer dans le store.
export async function savePhoto(temporaryUri: string): Promise<string> {
  const folder = `${DocumentDirectoryPath}/${PHOTO_FOLDER}`;
  if (!(await exists(folder))) {
    await mkdir(folder);
  }
  const storedPath = `${PHOTO_FOLDER}/${generateId()}.jpg`;
  await copyFile(temporaryUri, `${DocumentDirectoryPath}/${storedPath}`);
  return storedPath;
}

export async function deletePhoto(storedPath: string): Promise<void> {
  if (!isStoredPhoto(storedPath)) return;
  const path = `${DocumentDirectoryPath}/${storedPath}`;
  if (await exists(path)) {
    await unlink(path);
  }
}

// Si l'image vient d'être prise (fichier temporaire), on la copie ; sinon on la garde telle quelle.
export async function persistIfTemporary(image: string): Promise<string> {
  return image.startsWith('file://') || image.startsWith('content://') ? savePhoto(image) : image;
}
