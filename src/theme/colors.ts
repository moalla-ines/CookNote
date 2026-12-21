// Direction « Chaleureux doux » : beige, terracotta, olive.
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
}

export const lightColors: ColorPalette = {
  background: '#FAF5EE',
  surface: '#FFFFFF',
  surfaceAlt: '#F3ECE3',
  border: '#EDE3D7',
  text: '#3A2E25',
  textMuted: '#86776A',
  primary: '#B5553C',
  onPrimary: '#FFFFFF',
  primarySoft: '#F2DDD3',
  onPrimarySoft: '#7A3322',
  secondary: '#6B7F3A',
  onSecondary: '#FFFFFF',
  secondarySoft: '#E6EBD8',
  onSecondarySoft: '#47562A',
  warning: '#A8661A',
  warningSoft: '#F6E6CC',
  onWarningSoft: '#6E4310',
  error: '#B3261E',
  errorSoft: '#F6DEDB',
  onErrorSoft: '#8C1D18',
};

// Sombre doux : fond brun très foncé plutôt que noir, couleurs désaturées.
export const darkColors: ColorPalette = {
  background: '#1E1915',
  surface: '#28211C',
  surfaceAlt: '#322A23',
  border: '#3A312A',
  text: '#F1E8DF',
  textMuted: '#B3A496',
  primary: '#D9826A',
  onPrimary: '#2A1610',
  primarySoft: '#4A2E25',
  onPrimarySoft: '#F2C6B6',
  secondary: '#A9BC7A',
  onSecondary: '#1E2410',
  secondarySoft: '#353D25',
  onSecondarySoft: '#D3DFB4',
  warning: '#E0AE6A',
  warningSoft: '#47361F',
  onWarningSoft: '#F2D7AE',
  error: '#E8948C',
  errorSoft: '#4A2523',
  onErrorSoft: '#F5C9C4',
};
