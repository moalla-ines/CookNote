import { View } from 'react-native';
import { LogOut, Moon, Sun } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store/useAuthStore';
import type { RootStackScreenProps } from '@/navigation/types';
import { AppText, Button, Card } from '@/components/atoms';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function ProfileScreen({ navigation }: RootStackScreenProps<'Profile'>) {
  const { theme, mode, toggleMode } = useTheme();
  const signOut = useAuthStore((state) => state.signOut);

  return (
    <AppLayout edges={['top', 'bottom']} header={<ScreenHeader title="Profil" onBack={() => navigation.goBack()} />}>
      <Card style={{ gap: theme.spacing.md }}>
        <AppText variant="subtitle">Apparence</AppText>
        <Button
          title={mode === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair'}
          icon={mode === 'light' ? Moon : Sun}
          variant="secondary"
          onPress={toggleMode}
        />
      </Card>
      <View>
        {/* Déconnexion : le flux privé disparaît, on revient sur Connexion. */}
        <Button title="Se déconnecter" icon={LogOut} variant="outline" fullWidth onPress={signOut} />
      </View>
    </AppLayout>
  );
}
