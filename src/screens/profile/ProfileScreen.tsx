import { Alert, StyleSheet, Switch, View } from 'react-native';
import { LogOut, Moon, Sun, Trash } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import { deleteCurrentAccount } from '@/store/accountActions';
import { useAuthStore, useCurrentUser } from '@/store/useAuthStore';
import { useFavoritesCount } from '@/store/useFavoritesStore';
import { useJournalStats } from '@/store/useJournalStore';
import { useMyRecipes } from '@/store/useRecipesStore';
import { usePreferencesStore } from '@/store/usePreferencesStore';
import type { RootStackScreenProps } from '@/navigation/types';
import { AppText, Button, Card } from '@/components/atoms';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export function ProfileScreen({ navigation }: RootStackScreenProps<'Profile'>) {
  const { theme, mode, toggleMode } = useTheme();
  const { colors, spacing } = theme;
  const user = useCurrentUser();
  const logout = useAuthStore((s) => s.logout);
  const favoritesCount = useFavoritesCount();
  const createdCount = useMyRecipes().length;
  const { count: journalCount, averageRating } = useJournalStats();
  const { simulateErrors, setSimulateErrors } = usePreferencesStore(
    useShallow((s) => ({ simulateErrors: s.simulateErrors, setSimulateErrors: s.setSimulateErrors })),
  );

  const confirmDeleteAccount = () =>
    Alert.alert(
      'Supprimer mon compte ?',
      'Votre compte, vos favoris, vos recettes, votre liste de courses et votre carnet (photos comprises) seront définitivement supprimés.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => void deleteCurrentAccount() },
      ],
    );

  return (
    <AppLayout edges={['top', 'bottom']} header={<ScreenHeader title="Profil" onBack={() => navigation.goBack()} />}>
      {user ? (
        <Card style={{ gap: spacing.xs }}>
          <AppText variant="heading">{user.name}</AppText>
          <AppText color="textMuted">{user.email}</AppText>
          <AppText variant="caption" color="textMuted">
            Membre depuis le {dateFormatter.format(new Date(user.createdAt))}
          </AppText>
        </Card>
      ) : null}

      <Card style={{ gap: spacing.md }}>
        <AppText variant="subtitle">Statistiques</AppText>
        <View style={[styles.stats, { gap: spacing.sm }]}>
          <Stat value={String(favoritesCount)} label="Favoris" />
          <Stat value={String(createdCount)} label="Créées" />
          <Stat value={String(journalCount)} label="Plats réalisés" />
          <Stat value={averageRating === null ? '-' : `${averageRating}/5`} label="Note moyenne" />
        </View>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <AppText variant="subtitle">Réglages</AppText>
        <Button
          title={mode === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair'}
          icon={mode === 'light' ? Moon : Sun}
          variant="secondary"
          onPress={toggleMode}
        />
        <View style={[styles.row, { gap: spacing.md }]}>
          <View style={styles.flex}>
            <AppText style={styles.bold}>Simuler des erreurs</AppText>
            <AppText variant="caption" color="textMuted">
              Une requête sur 3 échoue, pour tester le bouton Réessayer.
            </AppText>
          </View>
          <Switch
            value={simulateErrors}
            onValueChange={setSimulateErrors}
            accessibilityLabel="Simuler des erreurs"
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor={colors.surface}
          />
        </View>
      </Card>

      <View>
        {/* Déconnexion : le flux privé disparaît, on revient sur Connexion. */}
        <Button title="Se déconnecter" icon={LogOut} variant="outline" fullWidth onPress={logout} />
      </View>
      <View>
        <Button title="Supprimer mon compte" icon={Trash} variant="ghost" fullWidth onPress={confirmDeleteAccount} />
      </View>
    </AppLayout>
  );
}

// Une statistique : grand chiffre + libellé.
function Stat({ value, label }: { value: string; label: string }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.md, padding: theme.spacing.md }]}>
      <AppText variant="heading" color="primary">{value}</AppText>
      <AppText variant="caption" color="textMuted">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap' },
  stat: { flexGrow: 1, flexBasis: '45%' },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  bold: { fontWeight: '600' },
});
