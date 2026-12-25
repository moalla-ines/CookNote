import { NavigationContainer } from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import { selectIsSignedIn, useAuthStore } from '@/store/useAuthStore';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { ScanScreen } from '@/screens/scan/ScanScreen';
import { AuthStack } from './AuthStack';
import { AppTabs } from './AppTabs';
import { toNavigationTheme } from './navigationTheme';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const { isSignedIn, hasHydrated } = useAuthStore(
    useShallow((s) => ({ isSignedIn: selectIsSignedIn(s), hasHydrated: s.hasHydrated })),
  );
  const navigationTheme = useMemo(() => toNavigationTheme(theme), [theme]);

  // Tant que la session n'est pas relue depuis MMKV, on n'affiche rien et le splash
  // natif reste visible : l'écran de connexion ne clignote pas avant l'écran d'accueil.
  if (!hasHydrated) {
    return null;
  }

  return (
    <NavigationContainer
      theme={navigationTheme}
      // onReady : la navigation et le premier écran sont affichés, on cache le splash en fondu.
      onReady={() => void BootSplash.hide({ fade: true })}
    >
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {isSignedIn ? (
          // Flux privé : les écrans publics n'existent plus, le bouton Retour
          // ne peut donc pas ramener à la connexion.
          <>
            <Root.Screen name="Main" component={AppTabs} />
            <Root.Screen name="Profile" component={ProfileScreen} />
            <Root.Screen name="Scan" component={ScanScreen} options={{ presentation: 'modal' }} />
          </>
        ) : (
          <Root.Screen name="Auth" component={AuthStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
