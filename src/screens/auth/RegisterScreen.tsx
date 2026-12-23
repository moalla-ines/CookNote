import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthStackScreenProps } from '@/navigation/types';
import { hasErrors, validateRegister, type FormErrors, type RegisterForm } from '@/utils/validators';
import { AppText, Button } from '@/components/atoms';
import { FormField, PasswordField } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

const EMPTY_FORM: RegisterForm = { name: '', email: '', password: '', confirmPassword: '' };

export function RegisterScreen({ navigation }: AuthStackScreenProps<'Register'>) {
  const { theme } = useTheme();
  // useShallow : on lit plusieurs valeurs du store en un seul abonnement.
  const { register, status, error, clearError } = useAuthStore(
    useShallow((s) => ({ register: s.register, status: s.status, error: s.error, clearError: s.clearError })),
  );

  const [form, setForm] = useState<RegisterForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors<RegisterForm>>({});

  // En arrivant sur l'écran, on efface l'erreur éventuelle de l'autre formulaire.
  useEffect(() => clearError(), [clearError]);

  const update = (field: keyof RegisterForm) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (error) clearError();
  };

  const submit = () => {
    const validation = validateRegister(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    const { name, email, password } = form;
    // Succès : l'utilisateur est connecté, le RootNavigator bascule sur le flux privé.
    void register({ name, email, password });
  };

  return (
    <AppLayout
      edges={['top', 'bottom']}
      header={<ScreenHeader title="Créer un compte" subtitle="Quelques secondes suffisent" onBack={() => navigation.goBack()} />}
    >
      <View style={{ gap: theme.spacing.md }}>
        <FormField label="Nom" value={form.name} onChangeText={update('name')} error={errors.name} autoComplete="name" />
        <FormField
          label="Email"
          value={form.email}
          onChangeText={update('email')}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <PasswordField
          label="Mot de passe (8 caractères minimum)"
          value={form.password}
          onChangeText={update('password')}
          error={errors.password}
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirmer le mot de passe"
          value={form.confirmPassword}
          onChangeText={update('confirmPassword')}
          error={errors.confirmPassword}
          autoComplete="new-password"
          onSubmitEditing={submit}
        />
      </View>

      {status === 'error' && error ? (
        <AppText color="error" align="center" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}

      <Button title="Créer mon compte" fullWidth loading={status === 'loading'} onPress={submit} />
    </AppLayout>
  );
}
