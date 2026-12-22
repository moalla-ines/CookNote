import { useState } from 'react';
import { View } from 'react-native';
import { Camera, QrCode } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { AppText, Button } from '@/components/atoms';
import { JournalEntryCard, SearchBar } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { sampleJournal } from './sampleData';

export function JournalPreview() {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');

  return (
    <AppLayout
      header={
        <ScreenHeader
          title="Carnet de cuisine"
          subtitle="Mes plats réalisés"
          right={<Button title="Scanner QR" icon={QrCode} variant="outline" size="sm" />}
        />
      }
    >
      <Button title="Nouvelle entrée dans le carnet" icon={Camera} fullWidth />
      <SearchBar value={query} onChangeText={setQuery} placeholder="Rechercher dans mon carnet" />
      <View style={{ gap: theme.spacing.md }}>
        <AppText variant="subtitle">Mes réalisations</AppText>
        {sampleJournal.map((entry) => (
          <JournalEntryCard key={entry.id} entry={entry} onPress={() => undefined} />
        ))}
      </View>
    </AppLayout>
  );
}
