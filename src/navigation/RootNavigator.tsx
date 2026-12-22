import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { useTheme } from '@/theme';
import { selectIsSignedIn, useAuthStore } from '@/store/useAuthStore';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { ScanScreen } from '@/screens/scan/ScanScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';
import { toNavigationTheme } from './navigationTheme';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const isSignedIn = useAuthStore(selectIsSignedIn);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const navigationTheme = useMemo(() => toNavigationTheme(theme), [theme]);

  // Tant que la session n'est pas relue depuis MMKV, on n'affiche rien :
  // sinon l'écran de connexion clignoterait avant l'écran d'accueil.
  // (Le splash bootsplash restera affiché pendant ce temps, semaine 3.)
  if (!hasHydrated) {
    return null;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {isSignedIn ? (
          // Flux privé : les écrans publics n'existent plus, le bouton Retour
          // ne peut donc pas ramener à la connexion.
          <>
            <Root.Screen name="Main" component={MainTabs} />
            <Root.Screen name="Profile" component={ProfileScreen} />
            <Root.Screen name="Scan" component={ScanScreen} options={{ presentation: 'modal' }} />
          </>
        ) : (
          <Root.Screen name="Auth" component={AuthNavigator} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
