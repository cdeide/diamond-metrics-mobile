import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, FlatList, Platform, Pressable, View } from 'react-native'
import { useIsFocused } from '@react-navigation/native'
import { gamesAPI } from '../services/api'
import { slateToday } from '../services/game-display'
import { AppText, Surface } from './themed'
import { useAppTheme } from '../theme/theme-context'
import GameCard, { GAME_CARD_WIDTH } from './game-card'

export default function GamesStrip({ previewSlate }) {
  const { theme } = useAppTheme()
  const focused = useIsFocused()
  const [appState, setAppState] = useState(AppState.currentState)
  const [slate, setSlate] = useState(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [requestedDate, setRequestedDate] = useState(slateToday)
  const list = useRef(null)
  const offset = useRef(0)
  const controller = useRef(null)
  const previousDate = useRef(null)
  const active = focused && appState === 'active'

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState)
    return () => subscription.remove()
  }, [])

  const fetchSlate = useCallback(async () => {
    controller.current?.abort()
    const request = new AbortController()
    controller.current = request
    const date = slateToday()
    setRequestedDate(date)
    if (previousDate.current !== date) {
      setSlate(null)
      setLoading(true)
      offset.current = 0
      list.current?.scrollToOffset({ offset: 0, animated: false })
      previousDate.current = date
    }
    try {
      const response = await gamesAPI.getSlate(date, request.signal)
      if (!request.signal.aborted) {
        setSlate(response.data)
        setError(false)
      }
    } catch (err) {
      if (!request.signal.aborted) setError(true)
    } finally {
      if (!request.signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (previewSlate || !active) return undefined
    fetchSlate()
    const timer = setInterval(fetchSlate, 60000)
    return () => {
      clearInterval(timer)
      controller.current?.abort()
    }
  }, [active, fetchSlate, previewSlate])

  const data = previewSlate || slate
  const games = data?.games || []
  const initialLoading = !previewSlate && loading && !data
  const stale = !previewSlate && (error || data?.freshness === 'stale')
  const unavailable = !initialLoading && (!data || data.freshness === 'never_synced')
  const dateLabel = new Date(`${data?.date || requestedDate}T12:00:00`).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const move = (direction) =>
    list.current?.scrollToOffset({
      offset: Math.max(0, offset.current + direction * 252),
      animated: true,
    })
  const controlStyle = {
    padding: 10,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceElevated,
  }
  return (
    <View style={{ marginBottom: 24 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 8,
        }}
      >
        <View>
          <AppText variant="title">Today's games</AppText>
          <AppText variant="label" color={theme.colors.textMuted}>
            {dateLabel} · MLB slate
          </AppText>
        </View>
        {Platform.OS === 'web' && games.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous games"
              onPress={() => move(-1)}
              style={controlStyle}
            >
              <AppText>‹</AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next games"
              onPress={() => move(1)}
              style={controlStyle}
            >
              <AppText>›</AppText>
            </Pressable>
          </View>
        )}
      </View>
      {stale && data && (
        <AppText
          variant="label"
          color={theme.colors.textMuted}
          style={{ marginBottom: 8 }}
          accessibilityLiveRegion="polite"
        >
          Scores may be out of date
          {data.last_synced_at
            ? ` · Updated ${new Date(data.last_synced_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
            : ''}
        </AppText>
      )}
      {initialLoading ? (
        <View
          accessibilityLabel="Loading games"
          style={{ flexDirection: 'row', gap: 12, overflow: 'hidden' }}
        >
          {[0, 1].map((key) => (
            <Surface key={key} style={{ width: GAME_CARD_WIDTH, height: 182, padding: 16 }}>
              {[100, 170, 140].map((width, i) => (
                <View
                  key={i}
                  style={{
                    width,
                    height: 16,
                    marginTop: 16,
                    borderRadius: 4,
                    backgroundColor: theme.colors.surfaceElevated,
                  }}
                />
              ))}
            </Surface>
          ))}
        </View>
      ) : unavailable ? (
        <Surface style={{ padding: 16 }}>
          <AppText variant="caption">Games are currently unavailable.</AppText>
          <Pressable
            accessibilityRole="button"
            onPress={fetchSlate}
            style={{ paddingVertical: 12 }}
          >
            <AppText color={theme.colors.accent}>Retry</AppText>
          </Pressable>
        </Surface>
      ) : games.length === 0 ? (
        <Surface style={{ padding: 16 }}>
          <AppText variant="caption">No games scheduled today.</AppText>
        </Surface>
      ) : (
        <FlatList
          ref={list}
          horizontal
          data={games}
          keyExtractor={(game) => game.id}
          renderItem={({ item }) => <GameCard game={item} />}
          ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
          showsHorizontalScrollIndicator={Platform.OS === 'web'}
          onScroll={(event) => {
            offset.current = event.nativeEvent.contentOffset.x
          }}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: 8 }}
        />
      )}
    </View>
  )
}
