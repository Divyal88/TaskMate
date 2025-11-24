import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../context/AuthContext';
import { AddTaskScreen } from '../screens/AddTaskScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { CompletedScreen } from '../screens/CompletedScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { StatisticsScreen } from '../screens/StatisticsScreen';
import { TaskDetailsScreen } from '../screens/TaskDetailsScreen';
import { palette } from '../theme/colors';
import type { AppTabParamList, RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<AppTabParamList>();

const AppTabs = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const icons: Record<string, string> = {
          Home: 'home-outline',
          Statistics: 'chart-line',
          AddTask: 'plus-box',
          Calendar: 'calendar-month',
          Completed: 'check-circle-outline',
          Settings: 'cog-outline',
        };

        return {
          headerShown: false,
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: palette.textMuted,
          tabBarStyle: {
            borderTopWidth: 0,
            elevation: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            height: 72,
            paddingBottom: 6,
            paddingTop: 8,
            backgroundColor: palette.surface,
            borderRadius: 0,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 4,
          },
          tabBarIcon: ({ color, size }) => {
            const name = icons[(route.name as string)] || 'circle-outline';
            // slightly larger icon for AddTask to make it more prominent
            const iconSize = route.name === 'AddTask' ? Math.max(size, 26) : size;
            return (
              <MaterialCommunityIcons name={name} size={iconSize} color={color} />
            );
          },
        };
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{ title: 'Stats', tabBarLabel: 'Stats' }}
      />
      <Tab.Screen
        name="AddTask"
        component={AddTaskScreen}
        options={{
          title: 'Add',
          tabBarLabel: 'Add Task',
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ title: 'Calendar', tabBarLabel: 'Calendar' }}
      />
      <Tab.Screen
        name="Completed"
        component={CompletedScreen}
        options={{ title: 'Done', tabBarLabel: 'Completed' }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings', tabBarLabel: 'Settings' }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { user, initializing } = useAuth();
  const theme = useTheme();

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: palette.primary,
        }}
      >
        <AppLogo size={100} variant="white" />
        <ActivityIndicator
          size="large"
          color={palette.surface}
          style={{ marginTop: 24 }}
        />
      </View>
    );
  }

  const navTheme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: theme.colors.background,
      card: theme.colors.surface,
      primary: theme.colors.primary,
      text: theme.colors.onSurface,
      border: theme.colors.outline,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerTransparent: true,
          headerTitleAlign: 'center',
        }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="Main"
              component={AppTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="TaskDetails"
              component={TaskDetailsScreen}
              options={{
                title: 'Task',
                headerBackTitle: 'Back',
              }}
            />
          </>
        ) : (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

