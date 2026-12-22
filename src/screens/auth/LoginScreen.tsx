import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';
import { ChefHat } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { LoginInput } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthStackScreenProps } from '@/navigation/types';
import { hasErrors, validateLogin, type FormErrors } from '@/utils/validators';
import { AppText, Button, Icon } from '@/components/atoms';
import { FormField, PasswordField } from '@/components/molecules';
import { AppLayout } from '@/components/templates';

export function LoginScreen({ navigation }: AuthStackScreenProps<'Login'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const login = useAuthStore((state) => state.login);
  const passwordRef = useRef<TextInputInstance>(null);

  const [form, setForm] = useState<LoginInput>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors<LoginInput>>({});
  const [formError, setFormError] = useState<string | null>(null);

  // Modifier un champ efface son erreur.
  const update = (field: keyof LoginInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  };

  const submit = () => {
    const validation = validateLogin(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    const result = login(form);
    // Succès : rien à faire, le RootNavigator affiche le flux privé tout seul.
    if (!result.ok) setFormError(result.error);
  };

  return (
    <AppLayout edges={['top', 'bottom']}>
      <View style={{ alignItems: 'center', gap: spacing.sm, marginTop: spacing.xxl }}>
        <Icon icon={ChefHat} size={56} color="primary" />
        <AppText variant="title" color="primary">CookNote</AppText>
        <AppText color="textMuted" align="center">Vos recettes d'étudiant, toujours sous la main.</AppText>
      </View>

      <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
        <FormField
          label="Email"
          value={form.email}
          onChangeText={update('email')}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <PasswordField
          ref={passwordRef}
          label="Mot de passe"
          value={form.password}
          onChangeText={update('password')}
          error={errors.password}
          autoComplete="password"
          returnKeyType="done"
          onSubmitEditing={submit}
        />
      </View>

      {formError ? (
        <AppText color="error" align="center" accessibilityLiveRegion="polite">
          {formError}
        </AppText>
      ) : null}

      <Button title="Se connecter" fullWidth onPress={submit} />
      <Button title="Créer un compte" variant="ghost" onPress={() => navigation.navigate('Register')} />
    </AppLayout>
  );
}
