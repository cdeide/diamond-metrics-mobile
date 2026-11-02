import React from 'react'
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Ionicons } from '@expo/vector-icons'
import TeamsScreen from '../screens/teams-screen'
import PlayersScreen from '../screens/team-detail-screen'
import PlayerDetailScreen from '../screens/player-detail-screen'
import SearchScreen from '../screens/search-screen'
import ProfileScreen from '../screens/profile-screen'
import AppHeaderTitle from '../components/app-header-title'
import { useAppTheme } from '../theme/theme-context'

const HomeStack = createNativeStackNavigator()
const SearchStack = createNativeStackNavigator()
const ProfileStack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

function HomeNavigator() {
  return (
    <HomeStack.Navigator
      initialRouteName="Teams"
      screenOptions={({ route }) => ({
        ...createHeaderOptions(screenTitles[route.name]),
      })}
    >
      <HomeStack.Screen
        name="Teams"
        component={TeamsScreen}
        options={{ title: 'MLB Teams' }}
      />
      <HomeStack.Screen
        name="Players"
        component={PlayersScreen}
        options={{ title: 'Team Profile', headerLeft: undefined, headerTitle: 'Team Profile' }}
      />
      <HomeStack.Screen
        name="PlayerDetail"
        component={PlayerDetailScreen}
        options={{ title: 'Player Profile', headerLeft: undefined, headerTitle: 'Player Profile' }}
      />
    </HomeStack.Navigator>
  )
}

function SearchNavigator() {
  return (
    <SearchStack.Navigator>
      <SearchStack.Screen
        name="SearchScreen"
        component={SearchScreen}
        options={createHeaderOptions('Search')}
      />
      <SearchStack.Screen name="PlayerDetail" component={PlayerDetailScreen} options={{ title: 'Player Profile' }} />
      <SearchStack.Screen name="Players" component={PlayersScreen} options={{ title: 'Team Profile' }} />
    </SearchStack.Navigator>
  )
}

function ProfileNavigator() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={createHeaderOptions('Profile')}
      />
    </ProfileStack.Navigator>
  )
}

function createHeaderOptions(title) {
  return {
    headerBackVisible: true,
    headerLeft: () => <AppHeaderTitle title={title} />,
    headerShadowVisible: false,
    headerTitle: '',
  }
}

const tabIcons = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Profile: ['person', 'person-outline'],
}

const screenTitles = {
  Teams: 'MLB Teams',
  Players: 'Team Roster',
  PlayerDetail: 'Player Stats',
}

export default function AppNavigator() {
  const { theme } = useAppTheme()
  const baseNavigationTheme = theme.dark ? DarkTheme : DefaultTheme
  const navigationTheme = {
    ...baseNavigationTheme,
    colors: {
      ...baseNavigationTheme.colors,
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.error,
    },
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
            const [activeIcon, inactiveIcon] = tabIcons[route.name]
            return (
              <Ionicons
                name={focused ? activeIcon : inactiveIcon}
                size={size}
                color={color}
              />
            )
          },
          tabBarShowLabel: false,
          tabBarActiveTintColor: theme.colors.accent,
          tabBarInactiveTintColor: theme.colors.textMuted,
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeNavigator}
        />
        <Tab.Screen name="Search" component={SearchNavigator} />
        <Tab.Screen name="Profile" component={ProfileNavigator} />
      </Tab.Navigator>
    </NavigationContainer>
  )
}
