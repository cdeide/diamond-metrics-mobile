import React from 'react'
import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../theme/theme-context'

const textVariants = {
  heading: 'heading',
  title: 'title',
  body: 'body',
  caption: 'caption',
  label: 'label',
  muted: 'body',
  error: 'body',
}

export function Screen({ children, style, ...props }) {
  const { theme } = useAppTheme()
  return (
    <View
      {...props}
      style={[{ flex: 1, backgroundColor: theme.colors.background }, style]}
    >
      {children}
    </View>
  )
}

export function Surface({ children, elevated = false, style, ...props }) {
  const { theme } = useAppTheme()
  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: elevated
            ? theme.colors.surfaceElevated
            : theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radii.md,
        },
        elevated && theme.elevation.card,
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function Card({ children, onPress, style, ...props }) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      {...props}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: pressed
            ? theme.colors.surfacePressed
            : theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radii.md,
        },
        theme.elevation.card,
        style,
      ]}
    >
      {children}
    </Pressable>
  )
}

export function AppText({ children, color, style, variant = 'body', ...props }) {
  const { theme } = useAppTheme()
  const typography = theme.typography[textVariants[variant] || 'body']
  const semanticColor = variant === 'muted'
    ? theme.colors.textMuted
    : variant === 'error'
      ? theme.colors.error
      : theme.colors.text

  return (
    <Text {...props} style={[typography, { color: color || semanticColor }, style]}>
      {children}
    </Text>
  )
}
