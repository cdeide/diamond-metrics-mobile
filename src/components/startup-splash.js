import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native'

import BrandLogo from './brand-logo'

const size = 180
const teamColorGraceMs = 600
const Landing = createContext(null)
export const useSplashLanding = () => useContext(Landing)

// Coordinates follow the outline and folded corner of the 180-point brand mark.
const outline = [
  [87, 161],
  [27, 102],
  [27, 38],
  [107, 38],
  [152, 84],
  [152, 102],
  [87, 161],
]
const corner = [
  [108, 27],
  [156, 27],
  [156, 75],
  [108, 27],
]
const strokes = [outline, corner].flatMap((points) =>
  points.slice(1).map(([x, y], i) => {
    const [startX, startY] = points[i]
    const length = Math.hypot(x - startX, y - startY)
    return {
      length,
      left: (x + startX - length) / 2,
      top: (y + startY) / 2 - 1,
      transform: [{ rotate: Math.atan2(y - startY, x - startX) + 'rad' }],
    }
  }),
)

export default function StartupSplash({ ready, awaitingTeamColor, children }) {
  const target = useRef(null)
  const root = useRef(null)
  const [frame, setFrame] = useState(null)
  const [motion, setMotion] = useState(null)
  const [elapsed, setElapsed] = useState(false)
  const [teamColorWaitElapsed, setTeamColorWaitElapsed] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const [finished, setFinished] = useState(false)
  const [landing, setLanding] = useState(null)
  const draw = useRef(new Animated.Value(0)).current
  const exit = useRef(new Animated.Value(0)).current

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active) setMotion(!value)
      })
      .catch(() => {
        if (active) setMotion(false)
      })
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) =>
      setMotion(!value),
    )
    return () => {
      active = false
      sub?.remove()
    }
  }, [])

  const visible = Boolean(frame)
  useEffect(() => {
    if (!drawn) return
    const timer = setTimeout(() => setElapsed(true), 1000)
    return () => clearTimeout(timer)
  }, [drawn])

  useEffect(() => {
    if (!visible || motion === null || drawn) return
    const anim = Animated.timing(draw, {
      toValue: 1,
      duration: motion ? 1350 : 0,
      easing: Easing.linear,
      useNativeDriver: false,
    })
    anim.start(({ finished }) => {
      if (finished) setDrawn(true)
    })
    return () => anim.stop()
  }, [visible, motion, drawn, draw])

  const waitingForTeamColor = awaitingTeamColor && !teamColorWaitElapsed
  useEffect(() => {
    if (!ready || !elapsed || !waitingForTeamColor || finished) return
    const timer = setTimeout(() => setTeamColorWaitElapsed(true), teamColorGraceMs)
    return () => clearTimeout(timer)
  }, [ready, elapsed, waitingForTeamColor, finished])

  useEffect(() => {
    if (!ready || !elapsed || !drawn || waitingForTeamColor || finished) return
    let active = true
    // Native headers can be attached after the auth route has resolved.
    const fallback = setTimeout(() => {
      if (active) setLanding({})
    }, 200)
    root.current?.measureInWindow((rx, ry) => {
      target.current?.measureInWindow((x, y, w, h) => {
        if (!active || !w || !h) return
        clearTimeout(fallback)
        setLanding({ x: x - rx + w / 2, y: y - ry + h / 2, scale: w / size })
      })
    })
    return () => {
      active = false
      clearTimeout(fallback)
    }
  }, [ready, elapsed, drawn, waitingForTeamColor, finished, frame])

  useEffect(() => {
    if (!landing) return
    const anim = Animated.timing(exit, {
      toValue: 1,
      duration: motion ? 700 : 140,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    })
    anim.start(({ finished }) => {
      if (finished) setFinished(true)
    })
    return () => anim.stop()
  }, [landing, motion, exit])

  const fade = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })
  const move = motion && landing?.scale && frame
  const travel = (end) => exit.interpolate({ inputRange: [0, 1], outputRange: [0, end] })
  return (
    <Landing.Provider value={finished ? null : target}>
      <View
        style={{ flex: 1 }}
        collapsable={false}
        ref={root}
        onLayout={({ nativeEvent: { layout } }) =>
          setFrame((old) =>
            old?.width === layout.width && old?.height === layout.height ? old : layout,
          )
        }
      >
        <View
          style={{ flex: 1 }}
          pointerEvents={finished ? 'auto' : 'none'}
          accessibilityElementsHidden={!finished}
          importantForAccessibility={finished ? 'auto' : 'no-hide-descendants'}
        >
          {children}
        </View>
        {!finished && (
          <View
            style={[StyleSheet.absoluteFill, styles.center]}
            accessible
            accessibilityLabel="Opening Diamond Metrics"
          >
            <Animated.View
              style={[StyleSheet.absoluteFill, { backgroundColor: '#121214', opacity: fade }]}
            />
            <Animated.View
              style={{
                width: size,
                height: size,
                opacity: move ? 1 : fade,
                transform: [
                  { translateX: move ? travel(landing.x - frame.width / 2) : 0 },
                  { translateY: move ? travel(landing.y - frame.height / 2) : 0 },
                  {
                    scale: move
                      ? exit.interpolate({ inputRange: [0, 1], outputRange: [1, landing.scale] })
                      : 1,
                  },
                ],
              }}
            >
              {motion &&
                !drawn &&
                strokes.map(({ length, ...position }, i) => (
                  <View key={i} style={[styles.segment, position, { width: length }]}>
                    <Animated.View
                      style={{
                        height: 2,
                        backgroundColor: '#fff',
                        width: draw.interpolate({
                          inputRange: [
                            (i / strokes.length) * 0.75,
                            ((i + 1) / strokes.length) * 0.75,
                          ],
                          outputRange: [0, length],
                          extrapolate: 'clamp',
                        }),
                      }}
                    />
                  </View>
                ))}
              <Animated.View
                style={{
                  opacity:
                    motion === false
                      ? 1
                      : draw.interpolate({ inputRange: [0, 0.65, 1], outputRange: [0, 0, 1] }),
                }}
              >
                <BrandLogo size={size} />
              </Animated.View>
            </Animated.View>
          </View>
        )}
      </View>
    </Landing.Provider>
  )
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  segment: { position: 'absolute', height: 2 },
})
