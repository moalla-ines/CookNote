import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  // Si fourni, affiche le bouton de filtres à droite.
  onFilterPress?: () => void;
  filterActive?: boolean;
}

// Champ contrôlé : la valeur vient du parent, qui gère le debounce (useDebounce).
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher une recette, un ingrédient…',
  onFilterPress,
  filterActive = false,
}: SearchBarProps) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: theme.radius.full,
            paddingHorizontal: spacing.lg,
            gap: spacing.sm,
          },
        ]}
      >
        <Icon icon={Search} size={20} color="textMuted" />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Rechercher"
          style={[styles.input, theme.typography.body, { color: colors.text }]}
        />
        {value.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Effacer la recherche" hitSlop={10} onPress={() => onChangeText('')}>
            <Icon icon={X} size={18} color="textMuted" />
          </Pressable>
        ) : null}
      </View>
      {onFilterPress ? (
        <IconButton
          icon={SlidersHorizontal}
          accessibilityLabel="Filtres"
          variant={filterActive ? 'solid' : 'outline'}
          size={48}
          onPress={onFilterPress}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  field: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', borderWidth: 1 },
  input: { flex: 1, paddingVertical: 10 },
});
