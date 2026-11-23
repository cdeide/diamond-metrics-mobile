import React from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import AppTabNavigator from './src/navigation/bottom-tab-navigator'
import { AppThemeProvider, useAppTheme } from './src/theme/theme-context'
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { AuthProvider, useAuth } from './src/auth/auth-context'
import StartupSplash from './src/components/startup-splash'
import AuthScreen from './src/screens/auth-screen'
import { useFavoriteTeamColor } from './src/hooks/use-favorite-team-color'

function ThemedApp({ awaitingTeamColor }) {
  const { resolvedMode, theme } = useAppTheme()
  const { status, user } = useAuth()
  const baseTheme = theme.dark ? DarkTheme : DefaultTheme
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: theme.colors.accent,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.error,
    },
  }

  return (
    <>
      <StatusBar style={resolvedMode === 'dark' ? 'light' : 'dark'} />
      <StartupSplash ready={status !== 'restoring'} awaitingTeamColor={awaitingTeamColor}>
        <NavigationContainer theme={navigationTheme}>
          {['signedIn', 'guest'].includes(status) ? (
            <AppTabNavigator key={user?.id || 'guest'} />
          ) : (
            <AuthScreen key={status} />
          )}
        </NavigationContainer>
      </StartupSplash>
    </>
  )
}

function AccountTheme() {
  const { secondaryColor, awaitingTeamColor } = useFavoriteTeamColor()
  return (
    <AppThemeProvider secondaryColor={secondaryColor}>
      <ThemedApp awaitingTeamColor={awaitingTeamColor} />
    </AppThemeProvider>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AccountTheme />
      </AuthProvider>
    </SafeAreaProvider>
  )
}
