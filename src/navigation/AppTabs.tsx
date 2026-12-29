import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BookOpen, Compass, NotebookPen, ShoppingCart, type LucideIcon } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Icon } from '@/components/atoms';
import { ShoppingListScreen } from '@/screens/shopping/ShoppingListScreen';
import { DiscoverNavigator, JournalNavigator, MyRecipesNavigator } from './stacks';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

const TAB_ICONS: Record<keyof AppTabParamList, LucideIcon> = {
  DiscoverTab: Compass,
  MyRecipesTab: NotebookPen,
  ShoppingTab: ShoppingCart,
  JournalTab: BookOpen,
};

export function AppTabs() {
  const { theme } = useTheme();
  const { colors, radius } = theme;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: ({ focused }) => (
          // Pastille colorée derrière l'icône de l'onglet actif.
          <View style={[styles.pill, focused && { backgroundColor: colors.primarySoft, borderRadius: radius.full }]}>
            <Icon icon={TAB_ICONS[route.name]} size={20} color={focused ? 'onPrimarySoft' : 'textMuted'} />
          </View>
        ),
      })}
    >
      <Tab.Screen name="DiscoverTab" component={DiscoverNavigator} options={{ title: 'Découvrir' }} />
      <Tab.Screen name="MyRecipesTab" component={MyRecipesNavigator} options={{ title: 'Mes recettes' }} />
      <Tab.Screen name="ShoppingTab" component={ShoppingListScreen} options={{ title: 'Courses' }} />
      <Tab.Screen name="JournalTab" component={JournalNavigator} options={{ title: 'Carnet' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  pill: { width: 56, height: 28, alignItems: 'center', justifyContent: 'center' },
});
