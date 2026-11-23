import React, { useEffect, useRef, useState } from 'react'
import { Animated, Platform, Pressable, View } from 'react-native'
import { AppText } from '../themed'
import EntityImage from '../entity-image'
import { AuthButton, AuthFeedback } from './controls'
import { teamDisplayName } from '../../constants/team-colors'
import { useTeams } from '../../hooks/use-teams'
import { useAppTheme } from '../../theme/theme-context'

const stride = 100

function TeamCarousel({ teams, value, onChange, disabled, width }) {
  const { theme } = useAppTheme()
  const selectedIndex = teams.findIndex((team) => team.id === value)
  const initialIndex = useRef(Math.max(0, selectedIndex)).current
  const scroll = useRef(null)
  const positioned = useRef(false)
  const offset = useRef(new Animated.Value(initialIndex * stride)).current

  useEffect(() => {
    if (Platform.OS !== 'web') return
    const element = scroll.current?.getScrollableNode()
    if (!element) return

    let drag = null
    let suppressClick = false

    function scrollWithWheel(event) {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX))
        return

      const previous = element.scrollLeft
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1
      element.scrollLeft += event.deltaY * unit
      if (element.scrollLeft !== previous) event.preventDefault()
    }

    function startDrag(event) {
      suppressClick = false
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      drag = { id: event.pointerId, x: event.clientX, offset: element.scrollLeft }
    }

    function moveDrag(event) {
      if (drag?.id !== event.pointerId || !(event.buttons & 1)) return
      const distance = drag.x - event.clientX
      if (!suppressClick && Math.abs(distance) < 5) return
      if (!suppressClick) element.setPointerCapture(event.pointerId)
      suppressClick = true
      element.scrollLeft = drag.offset + distance
    }

    function endDrag(event) {
      if (drag?.id === event.pointerId) drag = null
    }

    function preventImageDrag(event) {
      event.preventDefault()
    }

    function preventDragClick(event) {
      if (!suppressClick || !event.detail) return
      event.preventDefault()
      event.stopPropagation()
    }

    const listeners = [
      ['wheel', scrollWithWheel, { passive: false }],
      ['pointerdown', startDrag],
      ['pointermove', moveDrag],
      ['pointerup', endDrag],
      ['pointercancel', endDrag],
      ['lostpointercapture', endDrag],
      ['dragstart', preventImageDrag],
      ['click', preventDragClick, true],
    ]
    for (const args of listeners) element.addEventListener(...args)
    return () => {
      for (const args of listeners) element.removeEventListener(...args)
    }
  }, [])

  return (
    <Animated.ScrollView
      horizontal
      ref={scroll}
      style={Platform.OS === 'web' ? { cursor: 'grab', userSelect: 'none' } : undefined}
      snapToInterval={stride}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: Math.max(0, (width - stride) / 2),
        alignItems: 'center',
        height: 148,
      }}
      onContentSizeChange={() => {
        if (positioned.current) return
        positioned.current = true
        scroll.current?.scrollTo({ x: initialIndex * stride, animated: false })
      }}
      scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: offset } } }], {
        useNativeDriver: Platform.OS !== 'web',
      })}
    >
      {teams.map((team, index) => {
        const scale = offset.interpolate({
          inputRange: [-2, -1, 0, 1, 2].map((distance) => (index + distance) * stride),
          outputRange: [0.66, 0.84, 1.08, 0.84, 0.66],
          extrapolate: 'clamp',
        })
        const selected = team.id === value
        return (
          <View key={team.id} style={{ width: stride, alignItems: 'center' }}>
            <Animated.View
              style={{
                transform: [{ scale }],
                borderRadius: 18,
                backgroundColor: '#F4F4F5',
                shadowColor: theme.colors.shadow,
                shadowOffset: { width: 0, height: 6 },
                shadowRadius: 7,
                shadowOpacity: 0.32,
                elevation: 7,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={teamDisplayName(team)}
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => {
                  scroll.current?.scrollTo({ x: index * stride, animated: true })
                  onChange(team.id)
                }}
                style={({ pressed }) => ({
                  width: 86,
                  height: 92,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 18,
                  borderWidth: 3,
                  borderColor: selected ? theme.colors.accentStrong : 'transparent',
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <EntityImage
                  team
                  uri={team.logo_url}
                  size={64}
                  label={teamDisplayName(team)}
                  fallbackLabel={team.abbreviation || team.name}
                />
              </Pressable>
            </Animated.View>
          </View>
        )
      })}
    </Animated.ScrollView>
  )
}

export default function TeamPicker({ value, onChange, onContinue, disabled = false }) {
  const { teams, loading, error, retry } = useTeams()
  const [width, setWidth] = useState(0)
  const [choseNone, setChoseNone] = useState(false)
  const selected = teams.find((team) => team.id === value)
  return (
    <View style={{ gap: 8 }} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      <AuthFeedback busy={loading} error={error} />
      {error && <AuthButton label="Retry loading teams" secondary onPress={retry} />}
      {!loading && !error && teams.length === 0 && (
        <AppText variant="muted">No teams available yet. You can choose one later.</AppText>
      )}
      {teams.length > 0 && width > 0 && (
        <TeamCarousel
          teams={teams}
          width={width}
          value={value}
          disabled={disabled}
          onChange={(id) => {
            setChoseNone(false)
            onChange(id)
          }}
        />
      )}
      <AppText
        accessibilityLiveRegion="polite"
        variant="title"
        style={{ textAlign: 'center', minHeight: 24 }}
      >
        {selected ? teamDisplayName(selected) : ''}
      </AppText>
      {onContinue && (
        <AuthButton
          label="Continue"
          disabled={disabled || !selected}
          onPress={() => onContinue(value)}
        />
      )}
      <AuthButton
        label="No favorite team"
        secondary
        selected={choseNone && value == null}
        disabled={disabled}
        onPress={() => {
          if (onContinue) return onContinue(null)
          setChoseNone(true)
          onChange(null)
        }}
      />
    </View>
  )
}
