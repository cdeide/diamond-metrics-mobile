import React, { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native'
import { AppText } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'

export function AuthButton({
  label,
  onPress,
  secondary = false,
  compact = false,
  disabled = false,
  selected = false,
}) {
  const styles = useThemedStyles(createStyles)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        selected && styles.selected,
        pressed && !disabled && styles.dim,
        disabled && styles.disabled,
        compact && styles.compact,
      ]}
    >
      <AppText
        variant={compact ? 'caption' : 'body'}
        style={[!secondary && styles.buttonText, disabled && styles.disabledText]}
      >
        {label}
      </AppText>
    </Pressable>
  )
}

export function AuthField({ label, password = false, ...props }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStyles)
  const [visible, setVisible] = useState(false)
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textMuted}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={password && !visible}
        {...props}
      />
      {password && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onPress={() => setVisible(!visible)}
          style={styles.reveal}
        >
          <AppText variant="caption">{visible ? 'Hide password' : 'Show password'}</AppText>
        </Pressable>
      )}
    </View>
  )
}

export function AuthFeedback({ busy, error }) {
  const { theme } = useAppTheme()
  return (
    <>
      {busy && <ActivityIndicator accessibilityLabel="Working" color={theme.colors.accent} />}
      {error && (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite" variant="error">
          {error}
        </AppText>
      )}
    </>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    button: {
      backgroundColor: theme.colors.accentStrong,
      borderRadius: theme.radii.md,
      padding: 14,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: 5,
    },
    compact: { minHeight: 44, paddingVertical: 8, marginHorizontal: theme.spacing.md },
    buttonText: { color: theme.colors.onAccent, fontWeight: '600' },
    secondary: {
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    selected: { borderColor: theme.colors.accent, borderWidth: 2 },
    disabled: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.surface,
      borderWidth: 1,
      padding: 13,
      backgroundImage: theme.dark
        ? 'linear-gradient(180deg, rgba(161, 161, 170, 0.16), rgba(161, 161, 170, 0.05))'
        : 'linear-gradient(180deg, rgba(82, 82, 91, 0.06), rgba(82, 82, 91, 0.14))',
    },
    disabledText: { color: theme.colors.textMuted },
    dim: { opacity: 0.6 },
    field: { marginVertical: 8, gap: 6 },
    input: {
      color: theme.colors.text,
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radii.sm,
      minHeight: 48,
      paddingHorizontal: 12,
      fontSize: 16,
    },
    reveal: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-end' },
  })
