import { copyFile, unlink } from '@dr.pogodin/react-native-fs';
import { useAuthStore } from '@/store/useAuthStore';
import { selectJournalStats, useJournalStore } from '@/store/useJournalStore';
import { getRecipeImage } from '@/utils/recipeImages';
import { parseRecipeQr } from '@/utils/qrCode';

describe('parseRecipeQr', () => {
  it("extrait l'identifiant d'un QR code CookNote", () => {
    expect(parseRecipeQr('cooknote://recipe/r-001')).toBe('r-001');
    expect(parseRecipeQr('  cooknote://recipe/u-3f2a-91  ')).toBe('u-3f2a-91');
  });

  it('refuse les autres QR codes', () => {
    expect(parseRecipeQr('https://exemple.com')).toBeNull();
    expect(parseRecipeQr('cooknote://recipe/')).toBeNull();
    expect(parseRecipeQr('cooknote://user/r-001')).toBeNull();
  });
});

describe('useJournalStore', () => {
  const draft = {
    recipeId: 'r-001',
    recipeTitle: 'Pâtes au thon',
    photo: 'file:///cache/temp-123.jpg',
    date: '2026-12-23T12:00:00.000Z',
    rating: 4 as const,
    comment: 'Très bon',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    useAuthStore.setState({ users: {}, currentUserId: null, status: 'idle', error: null });
    useJournalStore.setState({ byUser: {} });
    await useAuthStore.getState().register({ name: 'Ines', email: 'ines@mail.com', password: 'motdepasse' });
  });

  const entries = () => useJournalStore.getState().byUser[useAuthStore.getState().currentUserId ?? ''] ?? [];

  it('copie la photo temporaire dans le dossier documents', async () => {
    await useJournalStore.getState().addEntry(draft);
    expect(copyFile).toHaveBeenCalledWith('file:///cache/temp-123.jpg', expect.stringMatching(/^\/docs\/photos\/.+\.jpg$/));
    const photo = entries()[0]?.photo ?? '';
    expect(photo).toMatch(/^photos\/.+\.jpg$/);
    // Le chemin stocké est relatif ; l'image affichée pointe vers le dossier documents.
    expect(getRecipeImage(photo)).toEqual({ uri: `file:///docs/${photo}` });
  });

  it('calcule le nombre d’entrées et la note moyenne', async () => {
    await useJournalStore.getState().addEntry(draft);
    await useJournalStore.getState().addEntry({ ...draft, rating: 5 });
    await useJournalStore.getState().addEntry({ ...draft, rating: 2 });
    const stats = selectJournalStats(useAuthStore.getState().currentUserId)(useJournalStore.getState());
    expect(stats).toEqual({ count: 3, averageRating: 3.7 });
  });

  it('supprime aussi le fichier de la photo', async () => {
    const id = (await useJournalStore.getState().addEntry(draft)) ?? '';
    const photo = entries()[0]?.photo ?? '';
    await useJournalStore.getState().deleteEntry(id);
    expect(entries()).toHaveLength(0);
    expect(unlink).toHaveBeenCalledWith(`/docs/${photo}`);
  });

  it("n'a pas de note moyenne quand le carnet est vide", () => {
    expect(selectJournalStats(useAuthStore.getState().currentUserId)(useJournalStore.getState())).toEqual({
      count: 0,
      averageRating: null,
    });
  });
});
