import { useState, type ComponentProps } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useTheme } from '@/theme';

// ComponentProps<typeof TextInput> inclut "ref" : depuis React 19, la ref est une prop
// comme les autres, plus besoin de forwardRef. Dans un écran : useRef<TextInputInstance>(null).
export interface InputProps extends ComponentProps<typeof TextInput> {
  hasError?: boolean;
}

export function Input({ hasError = false, style, onFocus, onBlur, ...rest }: InputProps) {
  const { theme } = useTheme();
  const { colors } = theme;
  const [focused, setFocused] = useState(false);

  const borderColor = hasError ? colors.error : focused ? colors.primary : colors.border;

  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[
        styles.base,
        theme.typography.body,
        {
          color: colors.text,
          backgroundColor: colors.surface,
          borderColor,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.md,
        },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 48, borderWidth: 1.5 },
});
