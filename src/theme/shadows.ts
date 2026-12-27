import type { ViewStyle } from 'react-native';
import type { ThemeMode } from './themes';

// Ombre douce des cartes (elevation pour Android, shadow* pour iOS).
// En mode sombre, une ombre ne se voit pas : on garde seulement une fine bordure.
export function cardShadow(mode: ThemeMode): ViewStyle {
  return mode === 'dark'
    ? {}
    : { elevation: 3, shadowColor: '#5A3A1E', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } };
}
