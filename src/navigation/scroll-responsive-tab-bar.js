import React, { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Keyboard,
  Platform,
  useWindowDimensions,
} from 'react-native'
import { BottomTabBar } from '@react-navigation/bottom-tabs'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { getTabBarBottom, TAB_BAR_HEIGHT } from './tab-bar-layout'
import { useTabScrollState } from './tab-scroll-context'

const COMPACT_SCALE = 0.82

export default function ScrollResponsiveTabBar(props) {
  const native = Platform.OS !== 'web'
  const { compact } = useTabScrollState()
  const progress = useRef(new Animated.Value(0)).current
  const [reduceMotion, setReduceMotion] = useState(false)
  const [keyboardVisible, setKeyboardVisible] = useState(() => native && Keyboard.isVisible())
  const { bottom } = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const sideInset = Math.max(native ? 28 : 20, (width - (native ? 340 : 380)) / 2)

  useEffect(() => {
    if (!native) return
    const ios = Platform.OS === 'ios'
    const showSubscription = Keyboard.addListener(
      ios ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true),
    )
    const hideSubscription = Keyboard.addListener(
      ios ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false),
    )
    return () => {
      showSubscription.remove()
      hideSubscription.remove()
    }
  }, [native])

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled)
    })
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion)
    return () => {
      active = false
      subscription.remove()
    }
  }, [])

  useEffect(() => {
    // Keep navigation steady for users who request reduced motion.
    const animation = Animated.timing(progress, {
      toValue: compact && !reduceMotion ? 1 : 0,
      duration: reduceMotion ? 0 : 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    })
    animation.start()
    return () => animation.stop()
  }, [compact, progress, reduceMotion])

  // Hide the whole floating bar so its bottom offset cannot leave it above the keyboard.
  if (keyboardVisible) return null

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        start: sideInset,
        end: sideInset,
        bottom: getTabBarBottom(bottom),
        // Translate by half the lost height to keep the bottom edge anchored.
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, (TAB_BAR_HEIGHT * (1 - COMPACT_SCALE)) / 2],
            }),
          },
          { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, COMPACT_SCALE] }) },
        ],
      }}
    >
      <BottomTabBar {...props} />
    </Animated.View>
  )
}
