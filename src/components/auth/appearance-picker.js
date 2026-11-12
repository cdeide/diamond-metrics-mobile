import React from 'react'
import { View } from 'react-native'
import { AppText } from '../themed'
import { AuthButton } from './controls'
import { useAppTheme } from '../../theme/theme-context'

export default function AppearancePicker() {
  const { mode, resolvedMode, setMode } = useAppTheme()
  return (
    <View>
      {['dark', 'light', 'system'].map((value) => (
        <AuthButton
          key={value}
          secondary
          selected={mode === value}
          label={`${mode === value ? '✓ ' : ''}${value[0].toUpperCase()}${value.slice(1)}`}
          onPress={() => setMode(value)}
        />
      ))}
      <AppText variant="caption">
        Currently using {resolvedMode} mode. Saved on this device.
      </AppText>
    </View>
  )
}
