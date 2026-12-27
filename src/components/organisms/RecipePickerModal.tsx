import { useMemo, useState } from 'react';
import { FlatList, Modal, StyleSheet, View } from 'react-native';
import { SearchX, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';
import { IconButton } from '@/components/atoms';
import { EmptyState, RecipeCard, SearchBar } from '@/components/molecules';
import { ScreenHeader } from './ScreenHeader';

export interface RecipePickerModalProps {
  visible: boolean;
  recipes: Recipe[];
  onClose: () => void;
  onSelect: (recipe: Recipe) => void;
}

// Choix d'une recette dans une liste (avec recherche), affiché dans une Modal.
export function RecipePickerModal({ visible, recipes, onClose, onSelect }: RecipePickerModalProps) {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q === '' ? recipes : recipes.filter((r) => r.title.toLowerCase().includes(q));
  }, [recipes, query]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.fill, { backgroundColor: theme.colors.background }]}>
        <ScreenHeader title="Choisir une recette" right={<IconButton icon={X} accessibilityLabel="Fermer" onPress={onClose} />} />
        <View style={{ padding: theme.spacing.lg, paddingBottom: 0 }}>
          <SearchBar value={query} onChangeText={setQuery} placeholder="Rechercher une recette" />
        </View>
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.md, flexGrow: 1 }}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item}
              onPress={() => {
                onSelect(item);
                onClose();
              }}
            />
          )}
          ListEmptyComponent={<EmptyState icon={SearchX} title="Aucune recette trouvée" />}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
