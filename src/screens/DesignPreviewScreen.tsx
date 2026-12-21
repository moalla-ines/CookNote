import { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { AppText, Badge, Button, Card, Input } from '@/components/atoms';
import { useTheme } from '@/theme';

// Écran temporaire pour vérifier le design system sur le téléphone.
export function DesignPreviewScreen() {
  const { theme, mode, toggleMode } = useTheme();
  const { colors, spacing: s, radius } = theme;
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={{ padding: s.lg, paddingTop: s.xxl * 1.5, gap: s.lg }}>
        <View>
          <AppText variant="title">CookNote</AppText>
          <AppText color="textMuted">Recette du jour</AppText>
        </View>

        <Card>
          <View style={{ height: 120, borderRadius: radius.md, backgroundColor: colors.primarySoft }} />
          <View style={{ gap: s.sm, marginTop: s.md }}>
            <AppText variant="subtitle">Pâtes au thon</AppText>
            <View style={{ flexDirection: 'row', gap: s.sm, flexWrap: 'wrap' }}>
              <Badge label="Facile" tone="success" />
              <Badge label="20 min" />
              <Badge label="Plat" tone="primary" />
            </View>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: s.sm, flexWrap: 'wrap' }}>
          <Badge label="Facile" tone="success" />
          <Badge label="Moyen" tone="warning" />
          <Badge label="Difficile" tone="error" />
        </View>

        <Input placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <View style={{ gap: s.xs }}>
          <Input placeholder="Champ en erreur" hasError />
          <AppText variant="caption" color="error">Message d'erreur</AppText>
        </View>

        <Button
          title="Voir la recette"
          loading={loading}
          onPress={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1500);
          }}
        />
        <Button title="Ajouter à ma liste" variant="secondary" />
        <Button title="Annuler" variant="outline" />
        <Button title={mode === 'light' ? 'Passer en sombre' : 'Passer en clair'} variant="ghost" onPress={toggleMode} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
