import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import { CATEGORIES, CATEGORY_LABELS, DIFFICULTIES, DIFFICULTY_LABELS, type Recipe } from '@/types';
import type { MyRecipesStackScreenProps } from '@/navigation/types';
import { useMyRecipes, useMyRecipesStore } from '@/store/useMyRecipesStore';
import { persistIfTemporary } from '@/utils/photoStorage';
import {
  hasRecipeErrors,
  toRecipeDraft,
  validateRecipeForm,
  type IngredientRowValues,
  type RecipeFormErrors,
  type RecipeFormValues,
  type StepRowValues,
} from '@/utils/validators';
import { AppText, Button } from '@/components/atoms';
import { FilterChip, FormField, IngredientInputRow, StepInputRow } from '@/components/molecules';
import { PhotoPicker, ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

// Clé de ligne : unique et stable, même si on supprime une ligne au milieu de la liste.
let rowCounter = 0;
const newKey = () => `row-${++rowCounter}`;
const emptyIngredient = (): IngredientRowValues => ({ key: newKey(), name: '', quantity: '', unit: '' });
const emptyStep = (): StepRowValues => ({ key: newKey(), text: '' });

function toFormValues(recipe: Recipe | undefined): RecipeFormValues {
  if (!recipe) {
    return {
      title: '',
      category: 'plat',
      difficulty: 'facile',
      durationMin: '',
      servings: '2',
      image: '',
      ingredients: [emptyIngredient()],
      steps: [emptyStep()],
    };
  }
  return {
    title: recipe.title,
    category: recipe.category,
    difficulty: recipe.difficulty,
    durationMin: String(recipe.durationMin),
    servings: String(recipe.servings),
    image: recipe.image,
    ingredients: recipe.ingredients.map((i) => ({ key: newKey(), name: i.name, quantity: String(i.quantity), unit: i.unit })),
    steps: recipe.steps.map((text) => ({ key: newKey(), text })),
  };
}

const NO_ERRORS: RecipeFormErrors = { ingredientRows: {} };

export function RecipeFormScreen({ navigation, route }: MyRecipesStackScreenProps<'RecipeForm'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const recipeId = route.params?.recipeId;
  const existing = useMyRecipes().find((r) => r.id === recipeId);
  const { addRecipe, updateRecipe } = useMyRecipesStore(
    useShallow((s) => ({ addRecipe: s.addRecipe, updateRecipe: s.updateRecipe })),
  );

  // Formulaire contrôlé : toutes les valeurs vivent dans l'état React.
  const [values, setValues] = useState<RecipeFormValues>(() => toFormValues(existing));
  const [errors, setErrors] = useState<RecipeFormErrors>(NO_ERRORS);

  const set = <K extends keyof RecipeFormValues>(field: K, value: RecipeFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }));

  // ---------- Listes dynamiques (immutabilité : on crée toujours un nouveau tableau) ----------
  const updateIngredient = (row: IngredientRowValues) =>
    set('ingredients', values.ingredients.map((r) => (r.key === row.key ? row : r)));
  const removeIngredient = (key: string) => set('ingredients', values.ingredients.filter((r) => r.key !== key));
  const updateStep = (row: StepRowValues) => set('steps', values.steps.map((r) => (r.key === row.key ? row : r)));
  const removeStep = (key: string) => set('steps', values.steps.filter((r) => r.key !== key));

  const [saving, setSaving] = useState(false);

  const save = async () => {
    const validation = validateRecipeForm(values);
    setErrors(validation);
    if (hasRecipeErrors(validation)) return;

    // Une photo qui vient d'être prise est temporaire : on la copie dans le dossier documents.
    setSaving(true);
    const image = await persistIfTemporary(values.image).catch(() => '');
    setSaving(false);
    const draft = toRecipeDraft({ ...values, image });
    if (existing) {
      updateRecipe(existing.id, draft);
      navigation.goBack();
      return;
    }
    const id = addRecipe(draft);
    // replace : le bouton Retour de la fiche ramène à la liste, pas au formulaire.
    if (id) navigation.replace('RecipeDetail', { recipeId: id });
  };

  return (
    <AppLayout
      header={<ScreenHeader title={existing ? 'Modifier la recette' : 'Nouvelle recette'} onBack={() => navigation.goBack()} />}
      footer={
        <View style={{ padding: spacing.lg }}>
          <Button title={existing ? 'Enregistrer les modifications' : 'Créer la recette'} fullWidth loading={saving} onPress={() => void save()} />
        </View>
      }
    >
      <View style={{ gap: spacing.sm }}>
        <AppText variant="caption" style={{ fontWeight: '600' }}>Photo (facultative)</AppText>
        <PhotoPicker value={values.image} onChange={(uri) => set('image', uri)} />
      </View>

      <FormField label="Titre" value={values.title} error={errors.title} onChangeText={(text) => set('title', text)} />

      <View style={{ gap: spacing.sm }}>
        <AppText variant="caption" style={{ fontWeight: '600' }}>Catégorie</AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {CATEGORIES.map((c) => (
            <FilterChip key={c} label={CATEGORY_LABELS[c]} selected={values.category === c} onPress={() => set('category', c)} />
          ))}
        </ScrollView>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="caption" style={{ fontWeight: '600' }}>Difficulté</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {DIFFICULTIES.map((d) => (
            <FilterChip key={d} label={DIFFICULTY_LABELS[d]} selected={values.difficulty === d} onPress={() => set('difficulty', d)} />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <FormField label="Durée (min)" keyboardType="number-pad" value={values.durationMin} error={errors.durationMin} onChangeText={(t) => set('durationMin', t)} />
        </View>
        <View style={{ flex: 1 }}>
          <FormField label="Personnes (1 à 8)" keyboardType="number-pad" value={values.servings} error={errors.servings} onChangeText={(t) => set('servings', t)} />
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Ingrédients</AppText>
        {values.ingredients.map((row) => (
          <IngredientInputRow
            key={row.key}
            row={row}
            error={errors.ingredientRows[row.key]}
            onChange={updateIngredient}
            onRemove={() => removeIngredient(row.key)}
            canRemove={values.ingredients.length > 1}
          />
        ))}
        {errors.ingredients ? <AppText variant="caption" color="error">{errors.ingredients}</AppText> : null}
        <Button title="Ajouter un ingrédient" icon={Plus} variant="ghost" size="sm" onPress={() => set('ingredients', [...values.ingredients, emptyIngredient()])} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Étapes</AppText>
        {values.steps.map((row, index) => (
          <StepInputRow
            key={row.key}
            index={index + 1}
            row={row}
            onChange={updateStep}
            onRemove={() => removeStep(row.key)}
            canRemove={values.steps.length > 1}
          />
        ))}
        {errors.steps ? <AppText variant="caption" color="error">{errors.steps}</AppText> : null}
        <Button title="Ajouter une étape" icon={Plus} variant="ghost" size="sm" onPress={() => set('steps', [...values.steps, emptyStep()])} />
      </View>
    </AppLayout>
  );
}
