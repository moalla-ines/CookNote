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
  JournalEntryForm: { recipeId?: string } | undefined;
};

export type MainTabParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

// ---------- Racine : flux public OU flux privé ----------
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  Profile: undefined;
  Scan: undefined;
};

// ---------- Props typées des écrans ----------
export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

export type DiscoverStackScreenProps<T extends keyof DiscoverStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<DiscoverStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

export type MyRecipesStackScreenProps<T extends keyof MyRecipesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<MyRecipesStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

export type JournalStackScreenProps<T extends keyof JournalStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<JournalStackParamList, T>,
  MainTabScreenProps<keyof MainTabParamList>
>;

// useNavigation() sans paramètre connaît toute la racine (navigation depuis un composant).
declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
