import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';

export interface AppLayoutProps {
  children: ReactNode;
  header?: ReactNode;
  // scroll : contenu dans un ScrollView. false pour les écrans dont le contenu est déjà
  // une FlatList / SectionList (sinon : listes imbriquées, mauvaises performances).
  scroll?: boolean;
  // padding horizontal du contenu (désactivé pour les listes qui gèrent le leur).
  padded?: boolean;
  // Bords protégés : 'bottom' est géré par la barre d'onglets dans les écrans à onglets.
  edges?: Edge[];
  footer?: ReactNode;
}

// Gabarit commun à tous les écrans : zone sûre, barre d'état, en-tête, clavier, défilement.
export function AppLayout({
  children,
  header,
  scroll = true,
  padded = true,
  edges = ['top'],
  footer,
}: AppLayoutProps) {
  const { theme, mode } = useTheme();
  const { colors, spacing } = theme;
  const contentPadding = padded ? { paddingHorizontal: spacing.lg } : null;

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      {header}
      <KeyboardAvoidingView
        style={styles.root}
        // Android redimensionne déjà la fenêtre quand le clavier s'ouvre.
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={[{ paddingVertical: spacing.lg, gap: spacing.lg }, contentPadding]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.root, contentPadding]}>{children}</View>
        )}
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
