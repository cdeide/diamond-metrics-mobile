import { useTabScroll } from '../navigation/tab-scroll-context'
import useTabContentInset from '../navigation/use-tab-content-inset'
import React, { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native'
import { AppText, Screen } from '../components/themed'
import PlayerHero from '../components/player-profile/player-hero'
import PlayerStatistics from '../components/player-profile/player-statistics'
import { createScreenStyles } from '../components/player-profile/styles'
import usePlayerProfile from '../hooks/use-player-profile'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'

const DEFAULT_EXPLANATION = 'Select any metric to see its meaning.'

export default function PlayerDetailScreen({ route, navigation }) {
  const bottomInset = useTabContentInset()
  const onScroll = useTabScroll()
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createScreenStyles)
  const { profile, error, retry, statMode, setStatMode } = usePlayerProfile(route.params.playerId)
  const [explanation, setExplanation] = useState(DEFAULT_EXPLANATION)

  const selectStatMode = (mode) => {
    setStatMode(mode)
    setExplanation(DEFAULT_EXPLANATION)
  }

  if (!profile) {
    return (
      <Screen style={styles.feedback}>
        {error ? (
          <>
            <AppText variant="error">{error}</AppText>
            <Pressable accessibilityRole="button" onPress={retry} style={styles.button}>
              <AppText>Try again</AppText>
            </Pressable>
          </>
        ) : (
          <>
            <ActivityIndicator color={theme.colors.accent} size="large" />
            <AppText variant="muted">Loading player profile…</AppText>
          </>
        )}
      </Screen>
    )
  }

  const openTeam = () => {
    const { player, team } = profile
    navigation.navigate('Players', {
      teamId: player.team_id,
      teamName: team ? `${team.city} ${team.name}` : 'Team profile',
      logoUrl: team?.logo_url,
    })
  }

  const hasPartialFailure = Object.values(profile.failed).some(Boolean)

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomInset }]}
        scrollIndicatorInsets={{ bottom: bottomInset }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.content}>
          <View style={styles.eyebrow}>
            <AppText variant="label" color={theme.colors.accent}>
              DIAMOND METRICS / SCOUTING REPORT
            </AppText>
            <AppText variant="caption" color={theme.colors.textMuted}>
              Recorded stats
            </AppText>
          </View>

          <PlayerHero
            key={profile.player.id}
            player={profile.player}
            team={profile.team}
            onOpenTeam={openTeam}
          />

          {hasPartialFailure && (
            <Pressable accessibilityRole="button" onPress={retry} style={styles.button}>
              <AppText variant="error">Some data could not load. Tap to retry.</AppText>
            </Pressable>
          )}

          <PlayerStatistics
            profile={profile}
            mode={statMode}
            onModeChange={selectStatMode}
            explanation={explanation}
            onExplain={setExplanation}
          />
        </View>
      </ScrollView>
    </Screen>
  )
}
