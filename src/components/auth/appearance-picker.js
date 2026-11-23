import React from 'react'
import { View } from 'react-native'
import { AuthButton } from './controls'
import { useAppTheme } from '../../theme/theme-context'

export default function AppearancePicker() {
  const { mode, setMode } = useAppTheme()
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
    </View>
  )
}
