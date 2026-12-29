# CookNote

Application mobile de recettes pour étudiants qui cuisinent avec un petit budget : catalogue de recettes, recettes personnelles, liste de courses et carnet de cuisine avec photos.

Projet du module **Cross Platform React Native**. Application **100 % locale** : aucun serveur, aucun appel réseau.

| | |
|---|---|
| **Type de projet** | **React Native CLI** 0.89 (nouvelle architecture, Hermes), pas Expo |
| **Navigation** | **React Navigation 7** (native-stack + bottom-tabs) |
| **Langage** | TypeScript `strict` + `noUncheckedIndexedAccess`, aucun `any` |
| **État** | Zustand 5 + middleware `persist` + MMKV 4 |
| **Plateforme testée** | Android (téléphone Samsung) |
| **Réalisation** | Ines Moalla, projet réalisé seule (monôme) |

---

## Captures d'écran

| Découvrir | Détail recette | Mes recettes |
|---|---|---|
| ![Découvrir](docs/screenshots/decouvrir.png) | ![Détail](docs/screenshots/detail.png) | ![Mes recettes](docs/screenshots/mes-recettes.png) |

| Courses | Carnet | Profil |
|---|---|---|
| ![Courses](docs/screenshots/courses.png) | ![Carnet](docs/screenshots/carnet.png) | ![Profil](docs/screenshots/profil.png) |

---

## Fonctionnalités

**Partie publique**
- Splash natif affiché jusqu'à la fin de la réhydratation des stores depuis MMKV.
- Inscription locale (nom, email, mot de passe d'au moins 8 caractères, confirmation) avec validation champ par champ et email unique.
- Connexion avec message générique « Identifiants incorrects » et bouton « Afficher le mot de passe ».
- Session conservée : l'utilisateur connecté arrive directement dans l'app.

**Partie privée : 4 onglets**
- **Découvrir** : recette du jour (avec tirage d'une autre), grille des catégories (`FlatList` à 2 colonnes), recettes rapides, recherche avec debounce (400 ms) sur le titre et les ingrédients, filtres par difficulté et durée. États chargement, vide et erreur avec « Réessayer ».
- **Détail recette** : image, informations, sélecteur de 1 à 8 personnes (quantités recalculées), favori, ajout à la liste de courses, **QR code de partage**.
- **Mes recettes** : segments *Favoris* / *Créées par moi*, formulaire de création et de modification (listes dynamiques d'ingrédients et d'étapes, photo caméra ou galerie, validation), suppression avec confirmation.
- **Courses** : `SectionList` regroupée par recette, cocher / décocher, supprimer les articles cochés, tout vider, compteur « x / y articles achetés ».
- **Carnet** : entrées avec photo (caméra ou galerie), date, note de 1 à 5 et commentaire. La recette se choisit dans une liste ou en **scannant un QR code** `cooknote://recipe/<id>` (écran de scan ouvert en modale).
- **Profil** (depuis le header) : nom, thème clair / sombre, statistiques (favoris, recettes créées, plats réalisés, note moyenne), réglage « Simuler des erreurs », déconnexion, **suppression du compte et de ses données**.

---

## Installation et lancement

### Prérequis
- Node.js 22.11 ou plus récent
- JDK 17
- Android SDK (platform-tools, variable `ANDROID_HOME` configurée). Android Studio n'est pas nécessaire.
- Un téléphone Android en mode débogage USB, ou un émulateur

### Installation
```bash
git clone https://github.com/moalla-ines/CookNote.git
cd CookNote
npm install
```

### Lancement en développement
Terminal 1, serveur Metro :
```bash
npm start
```
Terminal 2, compilation et installation sur le téléphone :
```bash
npm run android
```

> Metro est configuré sur le **port 8082**, car le port 8081 était occupé sur le poste de développement. Le script `android` exécute `adb reverse tcp:8081 tcp:8082` pour que le téléphone le trouve.

### Vérifications
```bash
npx tsc --noEmit   # typage strict
npx jest           # tests unitaires
npx eslint src     # lint
```

### APK de release
```bash
cd android
./gradlew assembleRelease
```
L'APK est généré dans `android/app/build/outputs/apk/release/app-release.apk`.

---

## Choix techniques

### Pourquoi React Native CLI
Le CLI donne un accès direct au projet natif Android (`android/`) : icône adaptative, bootsplash, permissions et modules natifs (VisionCamera, MMKV, quick-crypto), sans development build Expo.

### Pourquoi React Navigation plutôt qu'Expo Router
- Expo Router est lié à l'écosystème Expo ; React Navigation est la référence pour un projet CLI.
- Les `ParamList` typées font vérifier par TypeScript chaque `navigate` et chaque paramètre d'écran.
- La structure demandée (Stack + onglets imbriqués + modale + flux public / privé) s'écrit directement en composants : `RootNavigator` affiche `AuthStack` ou les onglets selon la session.

```
RootNavigator
├── AuthStack (non connecté) : Login, Register
└── (connecté)
    ├── Main = AppTabs
    │   ├── DiscoverTab : Discover → Category → RecipeDetail
    │   ├── MyRecipesTab : MyRecipes → RecipeForm → RecipeDetail
    │   ├── ShoppingTab : ShoppingList
    │   └── JournalTab : Journal → JournalEntryForm → JournalEntryDetail
    ├── Profile
    └── Scan (modale)
```

### Architecture
```
src/
├── components/   atoms / molecules / organisms / templates (Atomic Design)
├── screens/      un dossier par onglet
├── navigation/   RootNavigator, AuthStack, AppTabs, stacks, types.ts
├── repositories/ recipeRepository.ts (seul accès au catalogue JSON), errors.ts
├── store/        storage.ts (adaptateur MMKV) + stores Zustand
├── hooks/        useDebounce
├── theme/        couleurs, tokens, ThemeContext, ombres
├── types/        types métier
└── utils/        scaleQuantity, validators, guards, password, photoStorage, qrCode
```

Les données circulent ainsi : **écran → store Zustand → repository (catalogue) ou middleware `persist` (MMKV)**. Aucun écran n'importe le JSON ni MMKV.

- **Atomic Design** : 9 atomes (`AppText`, `Button`, `Input`, `Badge`, `Card`, `Icon`, `IconButton`, `RecipeImage`, `PhotoGradient`), 19 molécules, 7 organismes et le template `AppLayout` (zone sûre, barre d'état, header, clavier, défilement).
- **Alias** `@/` vers `src/` (tsconfig + babel-plugin-module-resolver).

### Données
- `assets/data/recipes.json` : 20 recettes, 4 par catégorie (entrée, plat, dessert, petit-déjeuner, snack).
- Le JSON est validé au chargement par la garde de type `isRecipe(value: unknown): value is Recipe`.
- `recipeRepository` expose `getAll`, `getById`, `getByCategory`, `search` et `getRandom`. Toutes renvoient des Promises avec un délai simulé de 300 à 800 ms. `getById` lève `RecipeNotFoundError` pour un identifiant inconnu.
- Mode « Simuler des erreurs » : une requête sur 3 échoue, pour montrer les états d'erreur et le bouton Réessayer.

### Stores Zustand
| Store | Contenu | Persisté |
|---|---|---|
| `useAuthStore` | comptes, session, `register` / `login` asynchrones avec `status` | oui |
| `useRecipesStore` | catalogue (chargement async, recherche, recette du jour) + **recettes personnelles (CRUD)** | recettes personnelles seulement |
| `useFavoritesStore` | favoris | oui |
| `useShoppingStore` | liste de courses, compteur dérivé | oui |
| `useJournalStore` | carnet, note moyenne dérivée | oui |
| `usePreferencesStore` | thème (par compte), simulation d'erreurs (réglage de développement, commun au téléphone) | oui |

- Les composants lisent l'état par sélecteurs, et avec `useShallow` quand ils lisent plusieurs valeurs.
- Valeurs dérivées : `useShoppingProgress` (x / y achetés), `useJournalStats` (nombre d'entrées, note moyenne), `useFavoritesCount`, `countByCategory`.
- **Données séparées par utilisateur** : chaque store persistant range ses données sous la forme `{ [userId]: ... }`. Deux comptes sur le même téléphone ne partagent rien.
- Le bootsplash est masqué quand `hasHydrated` est vrai (mis à jour par `onRehydrateStorage`) et que la navigation est prête.

### Sécurité
- Le mot de passe n'est **jamais stocké en clair** : il est haché avec PBKDF2-SHA256 (60 000 itérations) et un sel aléatoire par compte (`react-native-quick-crypto`). La comparaison se fait en temps constant.
- Les écrans ne reçoivent jamais le hash ni le sel (type `PublicUser`).
- Limite assumée : cette authentification est **locale**. Elle empêche de lire le mot de passe directement sur le téléphone, mais ne remplace pas un vrai serveur d'authentification.

### Fonctionnalités natives
- **Icône** personnalisée, adaptative sur Android (`mipmap-anydpi-v26`), avec son jeu d'icônes iOS.
- **Bootsplash** avec `react-native-bootsplash`.
- **Caméra** avec VisionCamera (photo, et scan QR via ML Kit).
- **Galerie** avec `react-native-image-picker`.
- **Photos persistantes** : elles sont copiées dans le dossier documents de l'app (`@dr.pogodin/react-native-fs`), et le store garde un chemin relatif `photos/<uuid>.jpg`. Elles s'affichent donc encore après un redémarrage.
- **Permission caméra refusée** : un message explicatif s'affiche, avec un bouton vers les réglages (`Linking.openSettings()`).

### Tester le scan QR
Générez un QR code contenant le texte `cooknote://recipe/r-003` (recette existante) ou `cooknote://recipe/r-999` (identifiant inconnu, qui affiche un message clair). Ouvrez ensuite Carnet → Nouvelle entrée → Scanner un QR code.
Le bouton QR de la fiche recette génère aussi un code scannable.

---

## Bonus réalisés
- QR code de partage d'une recette (`react-native-qrcode-svg`).
- Suppression du compte et de toutes ses données, photos comprises.
- Tests unitaires (Jest, 34 tests) : validateurs, QR code, stores (auth, favoris, courses avec recalcul des quantités, recettes, carnet, thème par compte, suppression de compte).

## Répartition des tâches
Projet réalisé **seule (monôme)** par Ines Moalla : conception, design, code, tests et documentation.

> Dans `git shortlog -sn`, deux noms apparaissent : `inesmoalla` (commits faits sur mon PC) et `Ines Moalla` (merges des pull requests faits sur GitHub). Il s'agit de la même personne et du même compte GitHub.

| Étape | Dates | Travail |
|---|---|---|
| 1 | 20–21 déc. | Projet CLI, TypeScript strict, architecture, thème, atomes et molécules, navigation, inscription et connexion |
| 2 | 22–25 déc. | Catalogue JSON et repository, Découvrir, recherche, détail, favoris, recettes personnelles, liste de courses |
| 3 | 27–29 déc. | Carnet (caméra, galerie, QR), icône, bootsplash, statistiques, finitions, README, APK |

## Crédits
- Icônes : [Lucide](https://lucide.dev) (licence ISC).
