// Direction « Chaleureux doux », alignée sur les maquettes : beige, orange cuit, vert herbes.
// Chaque couleur d'accent a une version "Soft" (fond pastel) et sa couleur de texte "on...Soft".
export interface ColorPalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  onPrimarySoft: string;
  secondary: string;
  onSecondary: string;
  secondarySoft: string;
  onSecondarySoft: string;
  warning: string;
  warningSoft: string;
  onWarningSoft: string;
  error: string;
  errorSoft: string;
  onErrorSoft: string;
  star: string;
  overlay: string;
}

export const lightColors: ColorPalette = {
  background: '#FAF6F0',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EDE4',
  border: '#E9E0D4',
  text: '#1F1A16',
  textMuted: '#6F655C',
  primary: '#D35F17',
  onPrimary: '#FFFFFF',
  primarySoft: '#FBE6D6',
  onPrimarySoft: '#9A3F0B',
  secondary: '#3E7C4A',
  onSecondary: '#FFFFFF',
  secondarySoft: '#E3F0E3',
  onSecondarySoft: '#2F6B3A',
  warning: '#B7791F',
  warningSoft: '#FCEFD2',
  onWarningSoft: '#7A4E0E',
  error: '#B3261E',
  errorSoft: '#F8E0DD',
  onErrorSoft: '#8C1D18',
  star: '#E0A526',
  overlay: 'rgba(20, 12, 6, 0.45)',
};

// Sombre doux : brun très foncé plutôt que noir, couleurs désaturées.
export const darkColors: ColorPalette = {
  background: '#1C1814',
  surface: '#26211C',
  surfaceAlt: '#302A24',
  border: '#3B342D',
  text: '#F3ECE4',
  textMuted: '#B5A99C',
  primary: '#F08A4B',
  onPrimary: '#24150A',
  primarySoft: '#4A2F1D',
  onPrimarySoft: '#F8C9A8',
  secondary: '#8CC49A',
  onSecondary: '#10241A',
  secondarySoft: '#263A2B',
  onSecondarySoft: '#BFE3C6',
  warning: '#E5B864',
  warningSoft: '#45351C',
  onWarningSoft: '#F4D9A6',
  error: '#EE968E',
  errorSoft: '#4A2523',
  onErrorSoft: '#F5C9C4',
  star: '#F0BE4A',
  overlay: 'rgba(0, 0, 0, 0.5)',
};
