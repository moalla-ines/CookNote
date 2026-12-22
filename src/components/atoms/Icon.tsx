import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorPalette } from '@/theme';

type IconColor = keyof ColorPalette;

export interface IconProps {
  icon: LucideIcon;
  size?: number;
  color?: IconColor;
  filled?: boolean;
}

// Toutes les icônes passent par ici : même épaisseur de trait et couleurs du thème.
export function Icon({ icon: LucideComponent, size = 20, color = 'text', filled = false }: IconProps) {
  const { theme } = useTheme();
  const tint = theme.colors[color];
  return <LucideComponent size={size} color={tint} strokeWidth={2} fill={filled ? tint : 'none'} />;
}
