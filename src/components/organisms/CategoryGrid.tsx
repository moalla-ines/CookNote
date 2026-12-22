import type { ReactElement } from 'react';
import { FlatList, useWindowDimensions } from 'react-native';
import { useTheme } from '@/theme';
import { CategoryTile } from '@/components/molecules/CategoryTile';
import type { Category } from '@/types';

export interface CategoryItem {
  category: Category;
  label: string;
  count: number;
  image?: string;
}

export interface CategoryGridProps {
  items: CategoryItem[];
  onSelect: (category: Category) => void;
  // L'écran Découvrir met la recherche et la recette du jour en en-tête :
  // la grille est alors la seule liste qui défile (pas de FlatList dans un ScrollView).
  header?: ReactElement;
  footer?: ReactElement;
}

export function CategoryGrid({ items, onSelect, header, footer }: CategoryGridProps) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const { width } = useWindowDimensions();
  // Largeur fixe d'une tuile : avec 5 catégories, la dernière ne s'étire pas sur toute la ligne.
  const tileWidth = (width - spacing.lg * 2 - spacing.md) / 2;

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.category}
      numColumns={2}
      columnWrapperStyle={{ gap: spacing.md }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <CategoryTile
          label={item.label}
          count={item.count}
          image={item.image}
          style={{ width: tileWidth }}
          onPress={() => onSelect(item.category)}
        />
      )}
    />
  );
}
