import { Alert } from 'react-native';
import { BookOpen, CalendarDays, Trash, UtensilsCrossed } from 'lucide-react-native';
import { useTheme } from '@/theme';
import type { JournalStackScreenProps } from '@/navigation/types';
import { useJournalEntries, useJournalStore } from '@/store/useJournalStore';
import { AppText, Badge, Button, Card, RecipeImage } from '@/components/atoms';
import { EmptyState, RatingStars } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function JournalEntryDetailScreen({ navigation, route }: JournalStackScreenProps<'JournalEntryDetail'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const entry = useJournalEntries().find((e) => e.id === route.params.entryId);
  const deleteEntry = useJournalStore((s) => s.deleteEntry);

  if (!entry) {
    return (
      <AppLayout header={<ScreenHeader title="Carnet" onBack={() => navigation.goBack()} />}>
        <EmptyState icon={BookOpen} title="Entrée introuvable" actionLabel="Retour" onAction={() => navigation.goBack()} />
      </AppLayout>
    );
  }

  const confirmDelete = () =>
    Alert.alert('Supprimer cette entrée ?', 'La photo sera aussi supprimée du téléphone.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          navigation.goBack();
          void deleteEntry(entry.id);
        },
      },
    ]);

  // Navigation imbriquée : de l'onglet Carnet vers la fiche dans l'onglet Découvrir.
  const openRecipe = () =>
    navigation.navigate('DiscoverTab', { screen: 'RecipeDetail', params: { recipeId: entry.recipeId } });

  return (
    <AppLayout header={<ScreenHeader title={entry.recipeTitle} subtitle="Carnet de cuisine" onBack={() => navigation.goBack()} />}>
      <RecipeImage image={entry.photo} style={{ height: 280, borderRadius: theme.radius.lg }} iconSize={48} />
      <Card style={{ gap: spacing.md }}>
        <Badge label={dateFormatter.format(new Date(entry.date))} icon={CalendarDays} />
        <RatingStars value={entry.rating} size={26} showValue />
        {entry.comment ? <AppText>« {entry.comment} »</AppText> : <AppText color="textMuted">Pas de commentaire.</AppText>}
      </Card>
      <Button title="Voir la recette" icon={UtensilsCrossed} variant="secondary" fullWidth onPress={openRecipe} />
      <Button title="Supprimer l'entrée" icon={Trash} variant="outline" fullWidth onPress={confirmDelete} />
    </AppLayout>
  );
}
