import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { BookOpen, QrCode } from 'lucide-react-native';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme';
import type { Rating, Recipe } from '@/types';
import type { JournalStackScreenProps } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useMyRecipes } from '@/store/useMyRecipesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { AppText, Button, Card } from '@/components/atoms';
import { FormField, RatingStars } from '@/components/molecules';
import { PhotoPicker, RecipePickerModal, ScreenHeader } from '@/components/organisms';
import { AppLayout } from '@/components/templates';

interface FormErrors {
  recipe?: string;
  photo?: string;
  rating?: string;
}

export function JournalEntryFormScreen({ navigation, route }: JournalStackScreenProps<'JournalEntryForm'>) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const { recipes, status, loadRecipes, fetchRecipe } = useRecipesStore(
    useShallow((s) => ({ recipes: s.recipes, status: s.status, loadRecipes: s.loadRecipes, fetchRecipe: s.fetchRecipe })),
  );
  const mine = useMyRecipes();
  const addEntry = useJournalStore((s) => s.addEntry);

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [photo, setPhoto] = useState('');
  const [rating, setRating] = useState<Rating | null>(null);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Le choix de recette porte sur le catalogue ET les recettes personnelles.
  const allRecipes = useMemo(() => [...mine, ...recipes], [mine, recipes]);

  useEffect(() => {
    if (status === 'idle') void loadRecipes();
  }, [status, loadRecipes]);

  // Retour de l'écran de scan : il renvoie l'identifiant de la recette lue dans le QR code.
  // L'écran reste monté pendant le scan : la photo et la note déjà saisies sont conservées.
  const scannedId = route.params?.recipeId;
  useEffect(() => {
    if (!scannedId) return;
    fetchRecipe(scannedId)
      .then((found) => {
        setRecipe(found);
        setErrors((e) => ({ ...e, recipe: undefined }));
      })
      .catch(() => setErrors((e) => ({ ...e, recipe: `Recette introuvable : ${scannedId}` })));
  }, [scannedId, fetchRecipe]);

  const save = async () => {
    const validation: FormErrors = {
      recipe: recipe ? undefined : 'Choisissez la recette réalisée.',
      photo: photo ? undefined : 'Ajoutez une photo du plat.',
      rating: rating ? undefined : 'Donnez une note de 1 à 5.',
    };
    setErrors(validation);
    if (!recipe || !photo || !rating) return;

    setSaving(true);
    try {
      const id = await addEntry({
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        photo,
        rating,
        comment: comment.trim(),
        date: new Date().toISOString(),
      });
      if (id) navigation.replace('JournalEntryDetail', { entryId: id });
    } catch {
      setErrors({ photo: "La photo n'a pas pu être enregistrée. Réessayez." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout
      header={<ScreenHeader title="Nouvelle entrée" subtitle="Un plat que vous avez réalisé" onBack={() => navigation.goBack()} />}
      footer={
        <View style={{ padding: spacing.lg }}>
          <Button title="Enregistrer dans le carnet" fullWidth loading={saving} onPress={() => void save()} />
        </View>
      }
    >
      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Recette réalisée</AppText>
        {recipe ? (
          <Card style={{ gap: spacing.xs }}>
            <AppText variant="label">{recipe.title}</AppText>
            <AppText variant="caption" color="textMuted">
              {recipe.durationMin} min • {recipe.servings} pers.
            </AppText>
          </Card>
        ) : null}
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <Button title={recipe ? 'Changer' : 'Choisir'} icon={BookOpen} variant="secondary" fullWidth onPress={() => setPickerOpen(true)} />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Scanner" icon={QrCode} variant="secondary" fullWidth onPress={() => navigation.navigate('Scan')} />
          </View>
        </View>
        {errors.recipe ? <AppText variant="caption" color="error">{errors.recipe}</AppText> : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Photo du plat</AppText>
        <PhotoPicker
          value={photo}
          error={errors.photo}
          onChange={(uri) => {
            setPhoto(uri);
            setErrors((e) => ({ ...e, photo: undefined }));
          }}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <AppText variant="subtitle">Ma note</AppText>
        <RatingStars
          value={rating ?? 0}
          size={34}
          onChange={(value) => {
            setRating(value);
            setErrors((e) => ({ ...e, rating: undefined }));
          }}
        />
        {errors.rating ? <AppText variant="caption" color="error">{errors.rating}</AppText> : null}
      </View>

      <FormField
        label="Commentaire (facultatif)"
        value={comment}
        onChangeText={setComment}
        multiline
        style={{ minHeight: 96, paddingTop: spacing.md, textAlignVertical: 'top' }}
        placeholder="Ce qui a marché, ce que vous changeriez…"
      />

      <RecipePickerModal visible={pickerOpen} recipes={allRecipes} onClose={() => setPickerOpen(false)} onSelect={setRecipe} />
    </AppLayout>
  );
}
