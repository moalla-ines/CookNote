import { useState } from 'react';
import { View } from 'react-native';
import { Camera, QrCode } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { JournalStackScreenProps } from '@/navigation/types';
import { AppText, Button } from '@/components/atoms';
import { JournalEntryCard, SearchBar } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { sampleJournal } from '@/screens/sampleData';

export function JournalScreen({ navigation }: JournalStackScreenProps<'Journal'>) {
  const { theme } = useTheme();
  const [query, setQuery] = useState('');

  return (
    <AppLayout
      header={
        <ScreenHeader
          title="Carnet de cuisine"
          subtitle="Mes plats réalisés"
          right={<Button title="Scanner QR" icon={QrCode} variant="outline" size="sm" onPress={() => navigation.navigate('Scan')} />}
        />
      }
    >
      <Button title="Nouvelle entrée dans le carnet" icon={Camera} fullWidth onPress={() => navigation.navigate('JournalEntryForm')} />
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
