import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BookOpen, Compass, NotebookPen, ShoppingCart, type LucideIcon } from 'lucide-react-native';
import { useTheme } from '@/theme';
import { Icon } from '@/components/atoms';
import { ShoppingListScreen } from '@/screens/shopping/ShoppingListScreen';
import { DiscoverNavigator, JournalNavigator, MyRecipesNavigator } from './stacks';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, LucideIcon> = {
  DiscoverTab: Compass,
  MyRecipesTab: NotebookPen,
  ShoppingTab: ShoppingCart,
  JournalTab: BookOpen,
};

export function MainTabs() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarIcon: ({ focused }) => (
          <Icon icon={TAB_ICONS[route.name]} size={22} color={focused ? 'primary' : 'textMuted'} />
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
