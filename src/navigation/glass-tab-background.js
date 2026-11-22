import React, { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native'
import { BlurView } from 'expo-blur'
import { useAppTheme } from '../theme/theme-context'

export default function GlassTabBackground() {
  const { theme } = useAppTheme()
  const [reduceTransparency, setReduceTransparency] = useState(false)

  useEffect(() => {
    if (Platform.OS !== 'ios') return
    let active = true
    AccessibilityInfo.isReduceTransparencyEnabled().then((enabled) => {
      if (active) setReduceTransparency(enabled)
    })
    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setReduceTransparency,
    )
    return () => {
      active = false
      subscription.remove()
    }
  }, [])

  // Android keeps a translucent surface without the cost of capturing nested native stacks.
  const useBlur = Platform.OS !== 'android' && !reduceTransparency
  const backgroundColor = reduceTransparency
    ? theme.colors.surface
    : useBlur
      ? 'transparent'
      : `${theme.colors.surface}C2`

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        styles.glass,
        {
          backgroundColor,
          borderColor: theme.dark ? '#FFFFFF30' : '#FFFFFF80',
          borderTopColor: theme.dark ? '#FFFFFF66' : '#FFFFFFE6',
          borderBottomColor: theme.dark ? '#FFFFFF18' : '#00000018',
        },
      ]}
    >
      {useBlur && Platform.OS === 'web' && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: theme.dark ? '#18181B48' : '#FFFFFF30',
              backdropFilter: 'blur(7px) saturate(180%)',
              WebkitBackdropFilter: 'blur(7px) saturate(180%)',
            },
          ]}
        />
      )}
      {useBlur && Platform.OS !== 'web' && (
        <BlurView
          tint={theme.dark ? 'systemUltraThinMaterialDark' : 'systemUltraThinMaterialLight'}
          intensity={30}
          style={StyleSheet.absoluteFill}
        />
      )}
      {!reduceTransparency && (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.innerRim,
            { borderColor: theme.dark ? '#FFFFFF0D' : '#FFFFFF66' },
          ]}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  innerRim: {
    margin: 1,
    borderRadius: 30,
    borderWidth: 1,
  },
  glass: {
    borderRadius: 32,
    borderWidth: 1,
    overflow: 'hidden',
  },
})
