import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { RootNavigator } from '@/navigation/RootNavigator';
import { usePreferencesStore } from '@/store/usePreferencesStore';

export default function App() {
  // Le thème choisi est sauvegardé dans MMKV et relu au démarrage.
  const themeMode = usePreferencesStore((state) => state.themeMode);
  const setThemeMode = usePreferencesStore((state) => state.setThemeMode);

  return (
    <SafeAreaProvider>
      <ThemeProvider initialMode={themeMode ?? undefined} onModeChange={setThemeMode}>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
