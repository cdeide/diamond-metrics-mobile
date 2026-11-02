import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { StyleSheet, useColorScheme, View } from 'react-native'
import { createAppTheme, royalVioletAccent } from './tokens'

const THEME_STORAGE_KEY = '@diamond-metrics/theme-mode'
const VALID_MODES = new Set(['dark', 'light', 'system'])
const AppThemeContext = createContext(null)
const initialDarkTheme = createAppTheme('dark', royalVioletAccent)

export function AppThemeProvider({ children, accent = royalVioletAccent }) {
  const systemMode = useColorScheme()
  const [mode, setModeState] = useState('dark')
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    let active = true

    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((storedMode) => {
        if (active && VALID_MODES.has(storedMode)) {
          setModeState(storedMode)
        }
      })
      .finally(() => {
        if (active) {
          setHydrated(true)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const setMode = (nextMode) => {
    if (!VALID_MODES.has(nextMode)) {
      throw new Error(`Unsupported theme mode: ${nextMode}`)
    }

    setModeState(nextMode)
    AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch((error) => {
      console.error('Unable to save theme preference:', error)
    })
  }

  const resolvedMode = mode === 'system'
    ? (systemMode === 'light' ? 'light' : 'dark')
    : mode
  const theme = useMemo(
    () => createAppTheme(resolvedMode, accent),
    [accent, resolvedMode],
  )
  const value = useMemo(
    () => ({ mode, resolvedMode, setMode, theme }),
    [mode, resolvedMode, theme],
  )

  if (!hydrated) {
    return (
      <View style={styles.loadingRoot}>
        <StatusBar style="light" backgroundColor={initialDarkTheme.colors.background} />
      </View>
    )
  }

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  )
}

export function useAppTheme() {
  const context = useContext(AppThemeContext)
  if (!context) {
    throw new Error('useAppTheme must be used within AppThemeProvider')
  }
  return context
}

export function useThemedStyles(styleFactory) {
  const { theme } = useAppTheme()
  return useMemo(() => styleFactory(theme), [styleFactory, theme])
}

const styles = StyleSheet.create({
  loadingRoot: {
    flex: 1,
    backgroundColor: initialDarkTheme.colors.background,
  },
})
