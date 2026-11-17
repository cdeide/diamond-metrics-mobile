import React from 'react'
import { Platform } from 'react-native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import HomeStackNavigator, { SearchNavigator, ProfileNavigator } from './home-stack-navigator'
import { useAppTheme } from '../theme/theme-context'

const Tab = createBottomTabNavigator()
const IOS_TAB_BAR_HEIGHT = 64
const IOS_TAB_BOTTOM_PADDING = 8
const iosTabIconStyle = { transform: [{ translateY: 10 }] }

const tabIcons = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Profile: ['person', 'person-outline'],
}

export default function AppTabNavigator() {
  const { theme } = useAppTheme()
  const { bottom } = useSafeAreaInsets()
  const ios = Platform.OS === 'ios'

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const [activeIcon, inactiveIcon] = tabIcons[route.name]
          return <Ionicons name={focused ? activeIcon : inactiveIcon} size={size} color={color} />
        },
        tabBarShowLabel: false,
        tabBarIconStyle: ios ? iosTabIconStyle : undefined,
        tabBarAccessibilityLabel: route.name,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          ...(ios && {
            height: IOS_TAB_BAR_HEIGHT,
            paddingBottom: Math.min(bottom, IOS_TAB_BOTTOM_PADDING),
          }),
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      <Tab.Screen name="Search" component={SearchNavigator} />
      <Tab.Screen name="Profile" component={ProfileNavigator} />
    </Tab.Navigator>
  )
}
