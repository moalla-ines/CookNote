import { useState } from 'react';
import { View } from 'react-native';
import { ChefHat } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthStackScreenProps } from '@/navigation/types';
import { AppText, Button, Icon } from '@/components/atoms';
import { FormField } from '@/components/molecules';
import { AppLayout } from '@/components/templates';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const signInDemo = useAuthStore((state) => state.signInDemo);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <AppLayout edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', gap: spacing.sm, marginTop: spacing.xxl }}>
        <Icon icon={ChefHat} size={56} color="primary" />
        <AppText variant="title" color="primary">CookNote</AppText>
        <AppText color="textMuted" align="center">Vos recettes d'étudiant, toujours sous la main.</AppText>
      </View>

      <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
        <FormField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <FormField label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
      </View>

      {/* TEMPORAIRE : la vraie connexion (vérification du hash) arrive avec feature/auth. */}
      <Button title="Se connecter" fullWidth onPress={signInDemo} />
      <Button title="Créer un compte" variant="ghost" onPress={() => navigation.navigate('Register')} />
    </AppLayout>
  );
}
