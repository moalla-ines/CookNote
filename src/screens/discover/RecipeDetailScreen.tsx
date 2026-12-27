import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { Check, Clock, Heart, Pencil, QrCode, SearchX, ShoppingCart, Trash } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Recipe } from '@/types';
import type { DiscoverStackParamList } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/errors';
import { useRecipesStore, isPersonalRecipeId, useMyRecipes } from '@/store/useRecipesStore';
import { useFavoritesStore, useIsFavorite } from '@/store/useFavoritesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { scaleIngredients } from '@/utils/scaleQuantity';
import { AppText, Badge, Button, IconButton, RecipeImage } from '@/components/atoms';
import { difficultyTone, EmptyState, ErrorState, IngredientRow, ServingsStepper, StepItem } from '@/components/molecules';
import { ScreenHeader, ShareRecipeModal } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

// Écran partagé par les onglets Découvrir et Mes recettes : seul "route" est utilisé,
// et ses paramètres ({ recipeId }) sont identiques dans les deux piles.
interface RecipeDetailScreenProps {
  route: RouteProp<DiscoverStackParamList, 'RecipeDetail'>;
}

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; recipe: Recipe }
  | { status: 'notFound' }
  | { status: 'error'; message: string };

export function RecipeDetailScreen({ route }: RecipeDetailScreenProps) {
  const { recipeId } = route.params;
  const navigation = useNavigation();
  const { theme } = useTheme();
  const fetchRecipe = useRecipesStore((s) => s.fetchRecipe);
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    fetchRecipe(recipeId)
      .then((recipe) => {
        if (!cancelled) setState({ status: 'success', recipe });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        // Erreur typée : un identifiant inconnu (ex. QR code) n'est pas une panne.
        if (error instanceof RecipeNotFoundError) setState({ status: 'notFound' });
        else setState({ status: 'error', message: error instanceof Error ? error.message : 'Erreur inattendue.' });
      });
    // Si l'écran est quitté avant la réponse, on ignore le résultat.
    return () => {
      cancelled = true;
    };
  }, [fetchRecipe, recipeId]);

  useEffect(() => load(), [load]);

  // Recette personnelle : lue directement dans le store, la fiche se met donc à jour
  // toute seule après une modification.
  const personal = useMyRecipes().find((r) => r.id === recipeId);

  const back = <ScreenHeader title="Recette" onBack={() => navigation.goBack()} />;

  if (state.status === 'loading') {
    return (
      <AppLayout header={back}>
        <ActivityIndicator color={theme.colors.primary} size="large" style={{ marginTop: theme.spacing.xxl }} />
      </AppLayout>
    );
  }
  if (state.status === 'notFound') {
    return (
      <AppLayout header={back}>
        <EmptyState
          icon={SearchX}
          title="Recette introuvable"
          message={`Aucune recette ne correspond à « ${recipeId} ».`}
          actionLabel="Retour"
          onAction={() => navigation.goBack()}
        />
      </AppLayout>
    );
  }
  if (state.status === 'error') {
    return (
      <AppLayout header={back}>
        <ErrorState message={state.message} onRetry={load} />
      </AppLayout>
    );
  }
  const recipe = personal ?? state.recipe;
  // key : si le nombre de personnes est modifié, le sélecteur repart de la nouvelle valeur.
  return <RecipeDetailContent key={`${recipe.id}-${recipe.servings}`} recipe={recipe} onBack={() => navigation.goBack()} />;
}

// Modifier / supprimer : seulement pour les recettes créées par l'utilisateur.
function PersonalRecipeActions({ recipe, onDeleted }: { recipe: Recipe; onDeleted: () => void }) {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const deleteRecipe = useRecipesStore((s) => s.deleteRecipe);

  // Le formulaire est dans la pile de l'onglet Mes recettes : navigation imbriquée depuis la racine.
  const edit = () =>
    navigation.navigate('Main', {
      screen: 'MyRecipesTab',
      params: { screen: 'RecipeForm', params: { recipeId: recipe.id } },
    });

  const confirmDelete = () =>
    Alert.alert('Supprimer la recette ?', `« ${recipe.title} » sera définitivement supprimée.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteRecipe(recipe.id);
          onDeleted();
        },
      },
    ]);

  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
      <View style={{ flex: 1 }}>
        <Button title="Modifier" icon={Pencil} variant="secondary" fullWidth onPress={edit} />
      </View>
      <View style={{ flex: 1 }}>
        <Button title="Supprimer" icon={Trash} variant="outline" fullWidth onPress={confirmDelete} />
      </View>
    </View>
  );
}

function RecipeDetailContent({ recipe, onBack }: { recipe: Recipe; onBack: () => void }) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const isFavorite = useIsFavorite(recipe.id);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const addToShoppingList = useShoppingStore((s) => s.addRecipe);
  const [servings, setServings] = useState(recipe.servings);
  // Nombre de personnes au moment de l'ajout : affiche la confirmation sous le bouton.
  const [addedFor, setAddedFor] = useState<number | null>(null);
  const [shareVisible, setShareVisible] = useState(false);

  const addIngredients = () => {
    addToShoppingList(recipe, servings);
    setAddedFor(servings);
  };

  // useMemo : on ne recalcule les quantités que si le nombre de personnes change.
  const ingredients = useMemo(
    () => scaleIngredients(recipe.ingredients, recipe.servings, servings),
    [recipe, servings],
  );

  return (
    <AppLayout
      header={
        <ScreenHeader
          title={recipe.title}
          subtitle={CATEGORY_LABELS[recipe.category]}
          onBack={onBack}
          right={
            <View style={{ flexDirection: 'row' }}>
              <IconButton icon={QrCode} accessibilityLabel="Partager par QR code" onPress={() => setShareVisible(true)} />
              <IconButton
                icon={Heart}
                accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                color="primary"
                filled={isFavorite}
                onPress={() => toggleFavorite(recipe.id)}
              />
            </View>
          }
        />
      }
    >
      <RecipeImage image={recipe.image} category={recipe.category} style={{ height: 220, borderRadius: theme.radius.lg }} iconSize={64} />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Badge label={`${recipe.durationMin} min`} icon={Clock} />
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone={difficultyTone[recipe.difficulty]} />
        <Badge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Nombre de personnes</AppText>
        <ServingsStepper value={servings} onChange={setServings} />
        <AppText variant="caption" color="textMuted">Les quantités s'adaptent automatiquement</AppText>
      </View>

      <View>
        <AppText variant="subtitle" style={{ marginBottom: spacing.xs }}>
          Ingrédients (pour {servings} pers.)
        </AppText>
        {ingredients.map((ing, index) => (
          <IngredientRow key={`${index}-${ing.name}`} ingredient={ing} />
        ))}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Button
          title={addedFor === servings ? 'Ajoutée à ma liste de courses' : 'Ajouter à ma liste de courses'}
          icon={addedFor === servings ? Check : ShoppingCart}
          variant={addedFor === servings ? 'secondary' : 'primary'}
          fullWidth
          onPress={addIngredients}
        />
        {addedFor !== null ? (
          <AppText variant="caption" color="textMuted" align="center" accessibilityLiveRegion="polite">
            Ingrédients pour {addedFor} pers. ajoutés. Un nouvel ajout remplace les quantités.
          </AppText>
        ) : null}
      </View>

      {isPersonalRecipeId(recipe.id) ? <PersonalRecipeActions recipe={recipe} onDeleted={onBack} /> : null}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Étapes de préparation</AppText>
        {recipe.steps.map((step, index) => (
          <StepItem key={`${index}-${step}`} index={index + 1} text={step} />
        ))}
      </View>

      <ShareRecipeModal recipe={recipe} visible={shareVisible} onClose={() => setShareVisible(false)} />
    </AppLayout>
  );
}
