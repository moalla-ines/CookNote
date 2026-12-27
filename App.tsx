import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import { useCurrentThemeMode, usePreferencesStore } from '@/store/usePreferencesStore';

export default function App() {
  // Le thème est sauvegardé dans MMKV, séparément pour chaque compte, et relu au démarrage.
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const themeMode = useCurrentThemeMode();
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);

  return (
    <SafeAreaProvider>
      {/* key : à chaque connexion ou déconnexion, le thème repart de celui du nouveau compte. */}
      <ThemeProvider key={currentUserId ?? 'guest'} initialMode={themeMode} onModeChange={setThemeMode}>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
