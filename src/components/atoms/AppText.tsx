import { Text, type TextProps } from 'react-native';
import { useTheme, type ColorPalette, type TextVariant } from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: keyof ColorPalette;
  align?: 'left' | 'center' | 'right';
}

export function AppText({ variant = 'body', color = 'text', align = 'left', style, ...rest }: AppTextProps) {
  const { theme } = useTheme();
  return (
    <Text
      style={[theme.typography[variant], { color: theme.colors[color], textAlign: align }, style]}
      {...rest}
    />
  );
}
