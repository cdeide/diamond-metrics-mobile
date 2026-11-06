import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, FlatList, Pressable, View } from 'react-native'
import { useIsFocused } from '@react-navigation/native'
import { gamesAPI } from '../services/api'
import { slateToday, sortGamesForDisplay } from '../services/game-display'
import { AppText, Surface } from './themed'
import { useAppTheme } from '../theme/theme-context'
import GameCard, { GAME_CARD_MIN_HEIGHT, GAME_CARD_WIDTH } from './game-card'

export default function GamesStrip({ previewSlate }) {
  const { theme } = useAppTheme()
  const focused = useIsFocused()
  const [appState, setAppState] = useState(AppState.currentState)
  const [slate, setSlate] = useState(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const list = useRef(null)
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
    if (previousDate.current !== date) {
      setSlate(null)
      setLoading(true)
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
  const games = sortGamesForDisplay(data?.games || [])
  const initialLoading = !previewSlate && loading && !data
  const stale = !previewSlate && (error || data?.freshness === 'stale')
  const unavailable = !initialLoading && (!data || data.freshness === 'never_synced')
  const accentLine = { height: 1, backgroundColor: theme.colors.accent }
  return (
    <View style={{ marginBottom: 16 }}>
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
      <View
        style={{
          backgroundColor: theme.colors.scoreboardTrack,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
          paddingVertical: 3,
          gap: 3,
          overflow: 'hidden',
        }}
      >
        <View style={accentLine} />
        {initialLoading ? (
          <View
            accessibilityLabel="Loading games"
            style={{ flexDirection: 'row', gap: 12, overflow: 'hidden' }}
          >
            {[0, 1].map((key) => (
              <Surface
                key={key}
                style={{ width: GAME_CARD_WIDTH, height: GAME_CARD_MIN_HEIGHT, padding: 7 }}
              >
                {[80, 140, 110].map((width, i) => (
                  <View
                    key={i}
                    style={{
                      width,
                      height: 12,
                      marginTop: 12,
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
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 6 }}
          />
        )}
        <View style={accentLine} />
      </View>
    </View>
  )
}
