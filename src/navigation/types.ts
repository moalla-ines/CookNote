import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { Category } from '@/types';

// ---------- Flux public ----------
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// ---------- Une pile par onglet ----------
export type DiscoverStackParamList = {
  Discover: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipes: undefined;
  RecipeForm: { recipeId?: string } | undefined;
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  Journal: undefined;
  // recipeId : renvoyé par l'écran de scan quand un QR code a été lu.
  // scanId change à chaque scan : rescanner le même QR remet bien la recette.
  JournalEntryForm: { recipeId?: string; scanId?: string } | undefined;
  JournalEntryDetail: { entryId: string };
};

export type AppTabParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

// ---------- Racine : flux public OU flux privé ----------
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<AppTabParamList>;
  Profile: undefined;
  Scan: undefined;
};

// ---------- Props typées des écrans ----------
export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type AppTabScreenProps<T extends keyof AppTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type DiscoverStackScreenProps<T extends keyof DiscoverStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<DiscoverStackParamList, T>,
  AppTabScreenProps<keyof AppTabParamList>
>;

export type MyRecipesStackScreenProps<T extends keyof MyRecipesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<MyRecipesStackParamList, T>,
  AppTabScreenProps<keyof AppTabParamList>
>;

export type JournalStackScreenProps<T extends keyof JournalStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<JournalStackParamList, T>,
  AppTabScreenProps<keyof AppTabParamList>
>;

// useNavigation() sans paramètre connaît toute la racine (navigation depuis un composant).
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
