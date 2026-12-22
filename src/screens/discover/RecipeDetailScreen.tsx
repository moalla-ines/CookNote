import { useMemo, useState } from 'react';
import { View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { Clock, Heart, ShoppingCart } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types';
import type { DiscoverStackParamList } from '@/navigation/types';
import { scaleIngredients } from '@/utils/scaleQuantity';
import { AppText, Badge, Button, IconButton, RecipeImage } from '@/components/atoms';
import { difficultyTone, IngredientRow, ServingsStepper, StepItem } from '@/components/molecules';
import { ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import { sampleRecipe, sampleRecipes } from '@/screens/sampleData';

// Écran partagé par les onglets Découvrir et Mes recettes : seul "route" est utilisé,
// et ses paramètres ({ recipeId }) sont identiques dans les deux piles.
interface RecipeDetailScreenProps {
  route: RouteProp<DiscoverStackParamList, 'RecipeDetail'>;
}

export function RecipeDetailScreen({ route }: RecipeDetailScreenProps) {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const { spacing } = theme;
  const recipe = sampleRecipes.find((r) => r.id === route.params.recipeId) ?? sampleRecipe;
  const [servings, setServings] = useState(recipe.servings);
  const [favorite, setFavorite] = useState(false);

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
          onBack={() => navigation.goBack()}
          right={
            <IconButton
              icon={Heart}
              accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              color="primary"
              filled={favorite}
              onPress={() => setFavorite((f) => !f)}
            />
          }
        />
      }
    >
      <RecipeImage image={recipe.image} style={{ height: 200, borderRadius: theme.radius.lg }} iconSize={48} />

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
        {ingredients.map((ing) => (
          <IngredientRow key={ing.name} ingredient={ing} />
        ))}
      </View>

      <Button title="Ajouter à ma liste de courses" icon={ShoppingCart} fullWidth />

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Étapes de préparation</AppText>
        {recipe.steps.map((step, index) => (
          <StepItem key={step} index={index + 1} text={step} />
        ))}
      </View>
    </AppLayout>
  );
}
