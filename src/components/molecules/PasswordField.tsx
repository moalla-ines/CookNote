import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { Input, type InputProps } from '@/components/atoms/Input';

export interface PasswordFieldProps extends Omit<InputProps, 'secureTextEntry'> {
  label: string;
  error?: string;
}

// Champ mot de passe avec bouton « Afficher / Masquer ».
export function PasswordField({ label, error, style, ...inputProps }: PasswordFieldProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);

  return (
    <View style={[styles.base, { gap: theme.spacing.xs }]}>
      <AppText variant="caption" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.row}>
        <Input
          {...inputProps}
          hasError={Boolean(error)}
          accessibilityLabel={label}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, style]}
        />
        <View style={styles.toggle}>
          <IconButton
            icon={visible ? EyeOff : Eye}
            color="textMuted"
            size={40}
            accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            onPress={() => setVisible((v) => !v)}
          />
        </View>
      </View>
      {error ? (
        <AppText variant="caption" color="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: 'stretch' },
  label: { fontWeight: '600' },
  row: { justifyContent: 'center' },
  input: { paddingRight: 48 },
  toggle: { position: 'absolute', right: 4 },
});
