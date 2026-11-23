import React from 'react'
import { Image, View } from 'react-native'
import { useAppTheme } from '../theme/theme-context'

export default function BrandLogo({ size }) {
  const { theme } = useAppTheme()
  const scale = size / 1254
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Diamond Metrics"
      style={{ width: size, height: size }}
    >
      <Image
        source={require('../../assets/diamond-metrics-logo.png')}
        resizeMode="contain"
        style={{ width: size, height: size }}
      />
      {theme.colors.logoAccent && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 192 * scale,
            right: 174 * scale,
            width: 0,
            height: 0,
            borderTopWidth: 315 * scale,
            borderLeftWidth: 310 * scale,
            borderTopColor: theme.colors.logoAccent,
            borderLeftColor: 'transparent',
          }}
        />
      )}
    </View>
  )
}
