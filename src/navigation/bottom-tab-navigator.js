import React from 'react'
import { View } from 'react-native'
import GlassTabBackground from './glass-tab-background'
import { TAB_BAR_HEIGHT } from './tab-bar-layout'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import ScrollResponsiveTabBar from './scroll-responsive-tab-bar'
import { TabScrollProvider } from './tab-scroll-context'
import HomeStackNavigator, { SearchNavigator, ProfileNavigator } from './home-stack-navigator'
import { useAppTheme } from '../theme/theme-context'

const Tab = createBottomTabNavigator()

const tabIcons = {
  Home: ['home', 'home-outline'],
  Search: ['search', 'search-outline'],
  Profile: ['person', 'person-outline'],
}

export default function AppTabNavigator() {
  return (
    <TabScrollProvider>
      <AppTabs />
    </TabScrollProvider>
  )
}

function AppTabs() {
  const { theme } = useAppTheme()

  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <ScrollResponsiveTabBar {...props} />}
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const [activeIcon, inactiveIcon] = tabIcons[route.name]
          return (
            <View
              style={{
                width: 76,
                height: 48,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? `${theme.colors.accent}20` : 'transparent',
              }}
            >
              <Ionicons name={focused ? activeIcon : inactiveIcon} size={size} color={color} />
            </View>
          )
        },
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarBackground: () => <GlassTabBackground />,
        tabBarItemStyle: { borderRadius: 24, marginHorizontal: 5 },
        // Fill the icon-only button's content height; UIKit otherwise reserves label space.
        tabBarIconStyle: { width: 76, height: 54 },
        tabBarAccessibilityLabel: route.name,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          position: 'relative',
          start: 0,
          end: 0,
          height: TAB_BAR_HEIGHT,
          paddingBottom: 0,
          paddingTop: 0,
          paddingHorizontal: 4,
          borderTopWidth: 0,
          borderRadius: 32,
          backgroundColor: 'transparent',
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: theme.dark ? 0.3 : 0.14,
          shadowRadius: 16,
          elevation: 0,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStackNavigator} />
      <Tab.Screen name="Search" component={SearchNavigator} />
      <Tab.Screen name="Profile" component={ProfileNavigator} />
    </Tab.Navigator>
  )
}
