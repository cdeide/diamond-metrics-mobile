import React from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import AppTabNavigator from './src/navigation/bottom-tab-navigator'
import { AppThemeProvider, useAppTheme } from './src/theme/theme-context'

function ThemedApp() {
  const { resolvedMode, theme } = useAppTheme()

  return (
    <>
      <StatusBar
        backgroundColor={theme.colors.background}
        style={resolvedMode === 'dark' ? 'light' : 'dark'}
      />
      <AppTabNavigator />
    </>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <ThemedApp />
      </AppThemeProvider>
    </SafeAreaProvider>
  )
}
