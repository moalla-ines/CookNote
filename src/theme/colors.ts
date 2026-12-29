// Direction « Vert basilic » : vert frais en couleur principale (et pour les succès),
// orange cuit en accent, fonds légèrement verts.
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
  background: '#F6F8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#EAF0E6',
  border: '#DCE5D9',
  text: '#18201B',
  textMuted: '#5C6A60',
  primary: '#2F7A4F',
  onPrimary: '#FFFFFF',
  primarySoft: '#DDEFE3',
  onPrimarySoft: '#1F5A39',
  secondary: '#B9510F',
  onSecondary: '#FFFFFF',
  secondarySoft: '#FBE6D6',
  onSecondarySoft: '#8A3A0A',
  warning: '#B7791F',
  warningSoft: '#FCEFD2',
  onWarningSoft: '#7A4E0E',
  error: '#B3261E',
  errorSoft: '#F8E0DD',
  onErrorSoft: '#8C1D18',
  star: '#E0A526',
  overlay: 'rgba(8, 16, 11, 0.5)',
};

// Sombre doux : vert très foncé plutôt que noir, couleurs désaturées.
export const darkColors: ColorPalette = {
  background: '#141A16',
  surface: '#1C241F',
  surfaceAlt: '#27312A',
  border: '#334038',
  text: '#EAF2EC',
  textMuted: '#A3B3A8',
  primary: '#7CCB9A',
  onPrimary: '#0E2417',
  primarySoft: '#234232',
  onPrimarySoft: '#BFE8CD',
  secondary: '#F0A070',
  onSecondary: '#2A1508',
  secondarySoft: '#4A2F1D',
  onSecondarySoft: '#F8C9A8',
  warning: '#E5B864',
  warningSoft: '#45351C',
  onWarningSoft: '#F4D9A6',
  error: '#EE968E',
  errorSoft: '#4A2523',
  onErrorSoft: '#F5C9C4',
  star: '#F0BE4A',
  overlay: 'rgba(0, 0, 0, 0.55)',
};
