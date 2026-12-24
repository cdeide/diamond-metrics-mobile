import { useTabScroll } from '../navigation/tab-scroll-context'
import useTabContentInset from '../navigation/use-tab-content-inset'
import React, { useState, useLayoutEffect, useRef } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppText, Screen } from '../components/themed'
import PlayerHero from '../components/player-profile/player-hero'
import PlayerStatistics from '../components/player-profile/player-statistics'
import { createScreenStyles } from '../components/player-profile/styles'
import usePlayerProfile from '../hooks/use-player-profile'
import { PlayerTheme, useAppTheme, useThemedStyles } from '../theme/theme-context'
import BasicStatsScreen from './basic-stats-screen'
import { SeasonButton, SeasonPicker } from '../components/player-profile/season-picker'
import { OffenseDetail } from '../components/player-profile/offense'
import { availableStatModes } from '../services/player-profile'

export default function PlayerDetailScreen({ route, navigation }) {
  return (
    <PlayerProfile
      key={route.params.playerId}
      playerId={route.params.playerId}
      navigation={navigation}
    />
  )
}

function PlayerProfile({ playerId, navigation }) {
  const data = usePlayerProfile(playerId)
  return (
    <PlayerTheme team={data.profile?.team}>
      <ProfileContent data={data} navigation={navigation} />
    </PlayerTheme>
  )
}

function ProfileContent({ data, navigation }) {
  const bottomInset = useTabContentInset()
  const onScroll = useTabScroll()
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createScreenStyles)
  const { profile, error, retry, statMode, setStatMode, season, activeSeason, chooseSeason } = data
  const [expanded, setExpanded] = useState(false)

  const [choosing, setChoosing] = useState(false)
  const [card, setCard] = useState(null)
  const scroll = useRef(null)
  const year = season ?? activeSeason
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTintColor: theme.colors.accent,
      headerTitleStyle: { color: theme.colors.text },
      headerRight: () => (
        <PlayerTheme team={profile?.team}>
          <SeasonButton year={year} onPress={() => setChoosing(true)} />
        </PlayerTheme>
      ),
    })
  }, [navigation, year, theme, profile?.team])
  const close = () => (choosing ? setChoosing(false) : setCard(null))
  const selectYear = (value) => {
    setCard(null)
    setChoosing(false)
    chooseSeason(value)
  }
  const overlay = (choosing || (card && card.id !== 'basic')) && (
    <Modal visible animationType="slide" onRequestClose={close}>
      <SafeAreaView style={styles.fullScreen}>
        <View style={styles.modalContent}>
          {choosing ? (
            <SeasonPicker
              activeSeason={activeSeason}
              birthDate={profile?.player.birth_date}
              selected={season}
              onChoose={selectYear}
              onClose={close}
            />
          ) : (
            profile && (
              <>
                <View style={styles.detailHeading}>
                  <Pressable accessibilityRole="button" onPress={close} style={styles.back}>
                    <AppText color={theme.colors.accent}>‹ Offense</AppText>
                  </Pressable>
                  <SeasonButton year={year} onPress={() => setChoosing(true)} />
                </View>
                <OffenseDetail profile={profile} card={card} />
              </>
            )
          )}
        </View>
      </SafeAreaView>
    </Modal>
  )

  if (!profile) {
    return (
      <Screen style={styles.feedback}>
        {overlay}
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

  const modes = availableStatModes(profile)
  return (
    <Screen>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomInset }]}
        scrollIndicatorInsets={{ bottom: bottomInset }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.content}>
          {expanded ? (
            <AppText variant="title">
              {profile.player.first_name} {profile.player.last_name}
            </AppText>
          ) : (
            <PlayerHero
              player={profile.player}
              team={profile.team}
              modes={modes}
              onOpenTeam={openTeam}
            />
          )}
          <PlayerStatistics
            profile={profile}
            mode={modes.includes(statMode) ? statMode : modes[0]}
            modes={modes}
            onModeChange={setStatMode}
            expanded={expanded}
            onExpand={() => {
              setExpanded(!expanded)
              scroll.current?.scrollTo({ y: 0, animated: false })
            }}
            retry={retry}
            onOpenCard={setCard}
          />
        </View>
      </ScrollView>
      {overlay}
      {card?.id === 'basic' && <BasicStatsScreen profile={profile} onClose={() => setCard(null)} />}
    </Screen>
  )
}
