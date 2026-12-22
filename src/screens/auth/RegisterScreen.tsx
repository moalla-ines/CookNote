import { useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthStackScreenProps } from '@/navigation/types';
import { Button } from '@/components/atoms';
import { FormField } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const { theme } = useTheme();
  const signInDemo = useAuthStore((state) => state.signInDemo);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  return (
    <AppLayout
      edges={['top', 'bottom']}
      header={<ScreenHeader title="Créer un compte" subtitle="Quelques secondes suffisent" onBack={() => navigation.goBack()} />}
    >
      <View style={{ gap: theme.spacing.md }}>
        <FormField label="Nom" value={name} onChangeText={setName} autoComplete="name" />
        <FormField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <FormField label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry />
        <FormField label="Confirmer le mot de passe" value={confirm} onChangeText={setConfirm} secureTextEntry />
      </View>
      {/* TEMPORAIRE : validation et création du compte arrivent avec feature/auth. */}
      <Button title="Créer mon compte" fullWidth onPress={signInDemo} />
    </AppLayout>
  );
}
