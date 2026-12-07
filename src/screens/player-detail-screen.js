import { useTabScroll } from '../navigation/tab-scroll-context'
import useTabContentInset from '../navigation/use-tab-content-inset'
import React, { useState } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppText, Screen } from '../components/themed'
import PlayerHero from '../components/player-profile/player-hero'
import PlayerStatistics from '../components/player-profile/player-statistics'
import { createScreenStyles } from '../components/player-profile/styles'
import usePlayerProfile from '../hooks/use-player-profile'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'

export default function PlayerDetailScreen({ route, navigation }) {
  const bottomInset = useTabContentInset()
  const onScroll = useTabScroll()
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createScreenStyles)
  const { profile, error, retry, statMode, setStatMode } = usePlayerProfile(route.params.playerId)
  const [expanded, setExpanded] = useState(false)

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

  const statistics = (
    <PlayerStatistics
      profile={profile}
      mode={statMode}
      onModeChange={setStatMode}
      expanded={expanded}
      onExpand={() => setExpanded(!expanded)}
      retry={retry}
    />
  )

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomInset }]}
        scrollIndicatorInsets={{ bottom: bottomInset }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.content}>
          <PlayerHero
            key={profile.player.id}
            player={profile.player}
            team={profile.team}
            onOpenTeam={openTeam}
          />

          {!expanded && statistics}
        </View>
      </ScrollView>
      {expanded && (
        <Modal visible animationType="slide" onRequestClose={() => setExpanded(false)}>
          <SafeAreaView style={styles.fullScreen}>
            <ScrollView contentContainerStyle={styles.scroll}>
              <View style={styles.content}>{statistics}</View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </Screen>
  )
}
