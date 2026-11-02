import React from 'react'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import AppNavigator from './src/navigation/app-navigator'
import { AppThemeProvider, useAppTheme } from './src/theme/theme-context'

function ThemedApp() {
  const { resolvedMode, theme } = useAppTheme()

  return (
    <>
      <StatusBar
        backgroundColor={theme.colors.background}
        style={resolvedMode === 'dark' ? 'light' : 'dark'}
      />
      <AppNavigator />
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
