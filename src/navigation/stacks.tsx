import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CategoryScreen } from '@/screens/discover/CategoryScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { JournalEntryDetailScreen } from '@/screens/journal/JournalEntryDetailScreen';
import { JournalEntryFormScreen } from '@/screens/journal/JournalEntryFormScreen';
import { JournalScreen } from '@/screens/journal/JournalScreen';
import { MyRecipesScreen } from '@/screens/my-recipes/MyRecipesScreen';
import { RecipeFormScreen } from '@/screens/my-recipes/RecipeFormScreen';
import type { DiscoverStackParamList, JournalStackParamList, MyRecipesStackParamList } from './types';

// Une pile par onglet : chaque onglet garde son propre historique.
const DiscoverStack = createNativeStackNavigator<DiscoverStackParamList>();
const MyRecipesStack = createNativeStackNavigator<MyRecipesStackParamList>();
const JournalStack = createNativeStackNavigator<JournalStackParamList>();

export function DiscoverNavigator() {
  return (
    <DiscoverStack.Navigator screenOptions={{ headerShown: false }}>
      <DiscoverStack.Screen name="Discover" component={DiscoverScreen} />
      <DiscoverStack.Screen name="Category" component={CategoryScreen} />
      <DiscoverStack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </DiscoverStack.Navigator>
  );
}

export function MyRecipesNavigator() {
  return (
    <MyRecipesStack.Navigator screenOptions={{ headerShown: false }}>
      <MyRecipesStack.Screen name="MyRecipes" component={MyRecipesScreen} />
      <MyRecipesStack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <MyRecipesStack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </MyRecipesStack.Navigator>
  );
}

export function JournalNavigator() {
  return (
    <JournalStack.Navigator screenOptions={{ headerShown: false }}>
      <JournalStack.Screen name="Journal" component={JournalScreen} />
      <JournalStack.Screen name="JournalEntryForm" component={JournalEntryFormScreen} />
      <JournalStack.Screen name="JournalEntryDetail" component={JournalEntryDetailScreen} />
    </JournalStack.Navigator>
  );
}
