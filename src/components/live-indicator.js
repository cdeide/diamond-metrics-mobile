import React, { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, AppState, StyleSheet, View } from 'react-native'
import { AppText } from './themed'
import { useAppTheme } from '../theme/theme-context'

export default function LiveIndicator() {
  const { theme } = useAppTheme()
  const scale = useRef(new Animated.Value(1)).current
  const [reduceMotion, setReduceMotion] = useState(true)
  const [appState, setAppState] = useState(AppState.currentState)

  useEffect(() => {
    let mounted = true
    AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (mounted) setReduceMotion(enabled)
      },
      () => {},
    )
    const motionSubscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    )
    const appSubscription = AppState.addEventListener('change', setAppState)
    return () => {
      mounted = false
      motionSubscription.remove()
      appSubscription.remove()
    }
  }, [])

  useEffect(() => {
    if (reduceMotion || appState !== 'active') return undefined
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.25,
          duration: 850,
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    )
    pulse.start()
    return () => {
      pulse.stop()
      scale.setValue(1)
    }
  }, [appState, reduceMotion, scale])

  return (
    <View style={styles.label}>
      <View style={styles.dotSpace}>
        <Animated.View
          style={[styles.dot, { backgroundColor: theme.colors.live, transform: [{ scale }] }]}
        />
      </View>
      <AppText variant="label" color={theme.colors.live}>
        LIVE
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  label: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dotSpace: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 5, height: 5, borderRadius: 3 },
})
