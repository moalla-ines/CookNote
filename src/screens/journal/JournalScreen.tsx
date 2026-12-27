import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { BookOpen, Camera, QrCode } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { JournalStackScreenProps } from '@/navigation/types';
import { useJournalEntries, useJournalStats } from '@/store/useJournalStore';
import { AppText, Button } from '@/components/atoms';
import { EmptyState, JournalEntryCard, SearchBar } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function JournalScreen({ navigation }: JournalStackScreenProps<'Journal'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const entries = useJournalEntries();
  const { count, averageRating } = useJournalStats();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q === ''
      ? entries
      : entries.filter((e) => e.recipeTitle.toLowerCase().includes(q) || e.comment.toLowerCase().includes(q));
  }, [entries, query]);

  const newEntry = () => navigation.navigate('JournalEntryForm');

  return (
    <AppLayout
      scroll={false}
      padded={false}
      header={
        <ScreenHeader
          title="Carnet de cuisine"
          subtitle={count > 0 ? `${count} plat${count > 1 ? 's' : ''} • note moyenne ${averageRating ?? '-'}/5` : 'Mes plats réalisés'}
          right={<Button title="Scanner QR" icon={QrCode} variant="outline" size="sm" onPress={() => navigation.navigate('Scan')} />}
        />
      }
    >
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Button title="Nouvelle entrée dans le carnet" icon={Camera} fullWidth onPress={newEntry} />
            {entries.length > 0 ? (
              <>
                <SearchBar value={query} onChangeText={setQuery} placeholder="Rechercher dans mon carnet" />
                <AppText variant="subtitle">Mes réalisations</AppText>
              </>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <JournalEntryCard entry={item} onPress={() => navigation.navigate('JournalEntryDetail', { entryId: item.id })} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={BookOpen}
            title={entries.length === 0 ? 'Votre carnet est vide' : 'Aucune entrée trouvée'}
            message={entries.length === 0 ? 'Photographiez un plat que vous avez cuisiné et donnez-lui une note.' : undefined}
          />
        }
      />
    </AppLayout>
  );
}
