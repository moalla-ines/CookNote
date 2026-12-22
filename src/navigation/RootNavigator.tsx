import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { ScanScreen } from '@/screens/scan/ScanScreen';
import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';
import { toNavigationTheme } from './navigationTheme';
import type { RootStackParamList } from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const navigationTheme = useMemo(() => toNavigationTheme(theme), [theme]);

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
