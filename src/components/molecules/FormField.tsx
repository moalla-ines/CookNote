import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppText } from '@/components/atoms/AppText';
import { Input, type InputProps } from '@/components/atoms/Input';

export interface FormFieldProps extends InputProps {
  label: string;
  error?: string;
}

// Libellé + champ + message d'erreur : utilisé par l'inscription et le formulaire de recette.
export function FormField({ label, error, ...inputProps }: FormFieldProps) {
  const { theme } = useTheme();
  return (
    <View style={[styles.base, { gap: theme.spacing.xs }]}>
      <AppText variant="caption" style={styles.label}>
        {label}
      </AppText>
      <Input hasError={Boolean(error)} accessibilityLabel={label} {...inputProps} />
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
});
