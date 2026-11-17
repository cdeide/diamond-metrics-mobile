import { useTabScroll } from '../navigation/tab-scroll-context'
import useTabContentInset from '../navigation/use-tab-content-inset'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Screen, Surface } from '../components/themed'
import TeamHero from '../components/team-profile/team-hero'
import { RosterPlayerCard, RosterSpotlightCard } from '../components/team-profile/roster-cards'
import { createTeamStyles } from '../components/team-profile/styles'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'
import { teamsAPI } from '../services/api'
import { isHitter, isPitcher } from '../services/team-roster'

const ROSTER_FILTERS = ['All', 'Hitters', 'Pitchers']
const SPOTLIGHT_METRICS = [
  ['HOME RUNS', 'home_runs', 'batting_stats'],
  ['OPS', 'ops', 'batting_stats', 3],
  ['STRIKEOUTS', 'strikeouts', 'pitching_stats'],
  ['ERA', 'era', 'pitching_stats', 2, true],
]

export default function TeamDetailScreen({ route, navigation }) {
  const bottomInset = useTabContentInset()
  const onScroll = useTabScroll()
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createTeamStyles)
  const [team, setTeam] = useState(null)
  const [roster, setRoster] = useState(null)
  const [error, setError] = useState('')
  const [rosterError, setRosterError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  useEffect(() => {
    let active = true
    setTeam(null)
    setRoster(null)
    setError('')
    setRosterError(false)
    setQuery('')
    setFilter('All')
    Promise.allSettled([
      teamsAPI.getById(route.params.teamId),
      teamsAPI.getRoster(route.params.teamId),
    ]).then(([detail, players]) => {
      if (!active) return
      if (detail.status === 'rejected') {
        setError(
          detail.reason.response?.status === 404
            ? 'Team not found.'
            : 'Unable to load this team. Please try again.',
        )
        return
      }
      setTeam(detail.value.data)
      if (players.status === 'fulfilled') setRoster(players.value.data)
      else setRosterError(true)
    })
    return () => {
      active = false
    }
  }, [route.params.teamId, attempt])
  const retry = () => setAttempt((value) => value + 1)
  const retryButton = (
    <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
      <AppText color={theme.colors.accent}>Try again</AppText>
    </Pressable>
  )
  if (!team)
    return (
      <Screen style={styles.feedback}>
        {error ? (
          <>
            <AppText variant="error">{error}</AppText>
            {retryButton}
          </>
        ) : (
          <>
            <ActivityIndicator color={theme.colors.accent} size="large" />
            <AppText variant="muted">Opening the clubhouse…</AppText>
          </>
        )}
      </Screen>
    )
  const players = roster || []
  const statsSeason = players
    .map((p) => p.batting_stats?.season || p.pitching_stats?.season)
    .find(Boolean)
  const hitters = players.filter(isHitter)
  const pitchers = players.filter(isPitcher)
  const term = query.trim().toLowerCase()
  const visiblePlayers = players.filter(
    (player) =>
      (filter === 'All' || (filter === 'Hitters' ? isHitter(player) : isPitcher(player))) &&
      `${player.first_name} ${player.last_name} ${player.position} ${player.jersey_number ?? ''}`
        .toLowerCase()
        .includes(term),
  )
  const openPlayer = (player) => navigation.push('PlayerDetail', { playerId: player.id })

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
              DIAMOND METRICS / CLUBHOUSE
            </AppText>
            <AppText variant="caption" color={theme.colors.textMuted}>
              TEAM DOSSIER
            </AppText>
          </View>
          <TeamHero team={team} />
          <View style={styles.summary}>
            {[
              ['PLAYERS', roster?.length],
              ['HITTERS', roster ? hitters.length : null],
              ['PITCHERS', roster ? pitchers.length : null],
            ].map(([label, count]) => (
              <Surface key={label} style={styles.summaryTile}>
                <AppText variant="label" color={theme.colors.accent}>
                  {label}
                </AppText>
                <AppText style={styles.summaryValue}>{count ?? '—'}</AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  In this collection
                </AppText>
              </Surface>
            ))}
          </View>
          <Surface style={styles.note}>
            <Ionicons name="information-circle-outline" color={theme.colors.accent} size={22} />
            <AppText variant="caption" style={styles.noteText}>
              Imported membership reflects MLB's roster feed at the last refresh, including
              additional injured-list players. Player totals cover the regular season, including
              time with other teams. Two-way players can appear in both groups.
            </AppText>
          </Surface>
          {rosterError ? (
            <Surface style={styles.empty}>
              <AppText variant="error">The roster could not load.</AppText>
              {retryButton}
            </Surface>
          ) : (
            <>
              {players.length > 0 && (
                <>
                  <View style={styles.sectionHeader}>
                    <AppText accessibilityRole="header" style={styles.sectionTitle}>
                      ROSTER SPOTLIGHT
                    </AppText>
                    <AppText variant="caption" color={theme.colors.textMuted}>
                      {statsSeason || 'Recorded'} leaders · No minimum qualification
                    </AppText>
                  </View>
                  <View style={styles.leaders}>
                    {SPOTLIGHT_METRICS.map((metric) => (
                      <RosterSpotlightCard
                        key={metric[1]}
                        metric={metric}
                        players={players}
                        onOpenPlayer={openPlayer}
                      />
                    ))}
                  </View>
                </>
              )}
              <View style={styles.sectionHeader}>
                <AppText accessibilityRole="header" style={styles.sectionTitle}>
                  MEET THE ROSTER
                </AppText>
                <AppText variant="caption" color={theme.colors.textMuted}>
                  {visiblePlayers.length} of {players.length} players
                </AppText>
              </View>
              {players.length > 0 && (
                <>
                  <View style={styles.filters}>
                    {ROSTER_FILTERS.map((value) => (
                      <Pressable
                        key={value}
                        accessibilityRole="button"
                        accessibilityState={{ selected: filter === value }}
                        onPress={() => setFilter(value)}
                        style={[styles.filter, value === filter && styles.selectedFilter]}
                      >
                        <AppText
                          color={value === filter ? theme.colors.accent : theme.colors.textMuted}
                          style={{ fontWeight: '700' }}
                        >
                          {value}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                  <Surface style={styles.search}>
                    <Ionicons name="search" size={18} color={theme.colors.textMuted} />
                    <TextInput
                      accessibilityLabel="Search this roster"
                      placeholder="Find a name, position, or number"
                      placeholderTextColor={theme.colors.textMuted}
                      value={query}
                      onChangeText={setQuery}
                      autoCorrect={false}
                      style={styles.input}
                    />
                  </Surface>
                </>
              )}
              <View style={styles.roster}>
                {visiblePlayers.map((player) => (
                  <RosterPlayerCard key={player.id} player={player} onOpenPlayer={openPlayer} />
                ))}
              </View>
              {visiblePlayers.length === 0 && (
                <Surface style={styles.empty}>
                  <Ionicons name="baseball-outline" size={36} color={theme.colors.accent} />
                  <AppText variant="title">
                    {players.length ? 'No matching players' : 'The clubhouse is ready'}
                  </AppText>
                  <AppText variant="muted">
                    {players.length
                      ? 'Try a different name or roster filter.'
                      : 'No players have been added to this team yet.'}
                  </AppText>
                  {players.length > 0 && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        setQuery('')
                        setFilter('All')
                      }}
                      style={styles.retry}
                    >
                      <AppText color={theme.colors.accent}>Clear filters</AppText>
                    </Pressable>
                  )}
                </Surface>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  )
}
