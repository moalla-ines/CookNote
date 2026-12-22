import { Camera } from 'lucide-react-native';
import type { JournalStackScreenProps } from '@/navigation/types';
import { EmptyState } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

export function JournalEntryFormScreen({ navigation }: JournalStackScreenProps<'JournalEntryForm'>) {
  return (
    <AppLayout header={<ScreenHeader title="Nouvelle entrée" onBack={() => navigation.goBack()} />}>
      <EmptyState icon={Camera} title="Photo et note à venir" message="Caméra, galerie et note : semaine 3." />
    </AppLayout>
  );
}
