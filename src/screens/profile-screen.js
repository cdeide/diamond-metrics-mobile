import React from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { AppText, Screen, Surface } from '../components/themed'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'

const MODE_OPTIONS = [
  { label: 'Dark', value: 'dark' },
  { label: 'Light', value: 'light' },
  { label: 'System', value: 'system' },
]

export default function ProfileScreen() {
  const { mode, resolvedMode, setMode, theme } = useAppTheme()
  const styles = useThemedStyles(createStyles)

  return (
    <Screen style={styles.container}>
      <AppText variant="heading">Profile</AppText>
      <AppText variant="muted" style={styles.intro}>
        Personalize how Diamond Metrics looks on this device.
      </AppText>

      <Surface style={styles.settingCard}>
        <AppText variant="title">Appearance</AppText>
        <AppText variant="muted" style={styles.settingDescription}>
          Choose a theme or follow your device setting.
        </AppText>

        <View style={styles.modeSelector}>
          {MODE_OPTIONS.map((option) => {
            const selected = mode === option.value
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={option.value}
                onPress={() => setMode(option.value)}
                style={({ pressed }) => [
                  styles.modeOption,
                  selected && styles.modeOptionSelected,
                  pressed && styles.modeOptionPressed,
                ]}
              >
                <AppText
                  color={selected ? theme.colors.onAccent : theme.colors.textMuted}
                  style={styles.modeOptionText}
                  variant="label"
                >
                  {option.label}
                </AppText>
              </Pressable>
            )
          })}
        </View>

        <AppText variant="caption" style={styles.activeMode}>
          Currently using {resolvedMode} mode
        </AppText>
      </Surface>
    </Screen>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      padding: theme.spacing.xl,
    },
    intro: {
      marginTop: theme.spacing.sm,
      lineHeight: 23,
    },
    settingCard: {
      marginTop: theme.spacing.xl,
      padding: theme.spacing.lg,
    },
    settingDescription: {
      marginTop: theme.spacing.xs,
      lineHeight: 21,
    },
    modeSelector: {
      flexDirection: 'row',
      marginTop: theme.spacing.lg,
      padding: theme.spacing.xs,
      borderRadius: theme.radii.lg,
      backgroundColor: theme.colors.surfaceElevated,
    },
    modeOption: {
      flex: 1,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radii.sm,
    },
    modeOptionSelected: {
      backgroundColor: theme.colors.accentStrong,
    },
    modeOptionPressed: {
      opacity: 0.78,
    },
    modeOptionText: {
      textAlign: 'center',
    },
    activeMode: {
      marginTop: theme.spacing.md,
      color: theme.colors.textMuted,
    },
  })
