import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { ThemeProvider } from '@/theme';
import { RootNavigator } from '@/navigation/RootNavigator';
import { usePreferencesStore } from '@/store/usePreferencesStore';

export default function App() {
  // Le thème choisi est sauvegardé dans MMKV et relu au démarrage.
  const { themeMode, setThemeMode } = usePreferencesStore(
    useShallow((s) => ({ themeMode: s.themeMode, setThemeMode: s.setThemeMode })),
  );

  return (
    <SafeAreaProvider>
      <ThemeProvider initialMode={themeMode ?? undefined} onModeChange={setThemeMode}>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
