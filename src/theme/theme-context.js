import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { StyleSheet, useColorScheme, View } from 'react-native'
import { createAppTheme } from './tokens'

const THEME_STORAGE_KEY = '@diamond-metrics/theme-mode'
const VALID_MODES = new Set(['dark', 'light', 'system'])
const AppThemeContext = createContext(null)
const initialDarkTheme = createAppTheme('dark')

export function AppThemeProvider({ children, secondaryColor }) {
  const systemMode = useColorScheme()
  const [mode, setModeState] = useState('system')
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

  const resolvedMode = mode === 'system' ? (systemMode === 'light' ? 'light' : 'dark') : mode
  const theme = useMemo(
    () => createAppTheme(resolvedMode, secondaryColor),
    [resolvedMode, secondaryColor],
  )
  const value = useMemo(() => ({ mode, resolvedMode, setMode, theme }), [mode, resolvedMode, theme])

  if (!hydrated) {
    return (
      <View style={styles.loadingRoot}>
        <StatusBar style="light" />
      </View>
    )
  }

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>
}

// Preserve the user's appearance and preference controls while scoping the accent.
export function PlayerTheme({ team, children }) {
  const parent = useAppTheme()
  const secondary = team?.secondaryColor
  const value = useMemo(
    () => ({
      ...parent,
      theme: createAppTheme(parent.resolvedMode, secondary),
    }),
    [parent, secondary],
  )
  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>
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
