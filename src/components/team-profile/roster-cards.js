import React from 'react'
import { View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Card, Surface } from '../themed'
import EntityImage from '../entity-image'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { formatStat } from '../../services/player-stats'
import { findRosterLeader } from '../../services/team-roster'
import { createTeamStyles } from './styles'

export function RosterPlayerCard({ player, onOpenPlayer }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createTeamStyles)

  const usesPitchingStats =
    /^(P|SP|RP|CP)$/i.test(player.position) || (!player.batting_stats && player.pitching_stats)
  const stats = usesPitchingStats ? player.pitching_stats : player.batting_stats
  const metrics = usesPitchingStats
    ? [
        ['ERA', 'era', 2],
        ['K', 'strikeouts'],
        ['WHIP', 'whip', 2],
      ]
    : [
        ['AVG', 'batting_average', 3],
        ['HR', 'home_runs'],
        ['OPS', 'ops', 3],
      ]
  return (
    <Card
      key={player.id}
      accessibilityRole="button"
      accessibilityLabel={`View ${player.first_name} ${player.last_name}`}
      onPress={() => onOpenPlayer(player)}
      style={styles.playerCard}
    >
      <View style={styles.playerTop}>
        <EntityImage
          uri={player.photo_url}
          label={`${player.first_name} ${player.last_name}`}
          size={72}
        />
        <View style={{ flex: 1 }}>
          <AppText variant="label" color={theme.colors.accent}>
            #{player.jersey_number ?? '—'} · {player.position}
          </AppText>
          <AppText variant="caption" style={{ marginTop: 6 }}>
            {player.first_name}
          </AppText>
          <AppText style={styles.playerLast}>{player.last_name}</AppText>
        </View>
        <Ionicons name="arrow-forward" size={20} color={theme.colors.accent} />
      </View>
      <View style={styles.playerStats}>
        {metrics.map(([label, key, digits]) => (
          <View key={key} style={{ flex: 1 }}>
            <AppText variant="label" color={theme.colors.textMuted}>
              {label}
            </AppText>
            <AppText style={styles.miniValue}>{formatStat(stats?.[key], digits)}</AppText>
          </View>
        ))}
      </View>
    </Card>
  )
}

export function RosterSpotlightCard({ metric, players, onOpenPlayer }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createTeamStyles)
  const [label, key, statsKey, digits, ascending] = metric

  const player = findRosterLeader(players, key, statsKey, ascending)
  return player ? (
    <Card
      key={key}
      accessibilityRole="button"
      accessibilityLabel={`View ${player.first_name} ${player.last_name}, ${label} ${formatStat(player[statsKey][key], digits)}`}
      onPress={() => onOpenPlayer(player)}
      style={styles.leader}
    >
      <AppText variant="label" color={theme.colors.accent}>
        {label}
      </AppText>
      <AppText style={styles.leaderValue}>{formatStat(player[statsKey][key], digits)}</AppText>
      <View style={styles.leaderPerson}>
        <EntityImage
          uri={player.photo_url}
          label={player.first_name + ' ' + player.last_name}
          size={44}
        />
        <View style={{ flex: 1 }}>
          <AppText variant="caption">{player.first_name}</AppText>
          <AppText style={styles.playerLast}>{player.last_name}</AppText>
        </View>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.accent} />
      </View>
    </Card>
  ) : (
    <Surface key={key} style={styles.leader}>
      <AppText variant="label" color={theme.colors.textMuted}>
        {label}
      </AppText>
      <AppText style={styles.leaderValue}>—</AppText>
      <AppText variant="caption" color={theme.colors.textMuted}>
        No recorded stats
      </AppText>
    </Surface>
  )
}
