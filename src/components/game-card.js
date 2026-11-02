import React from 'react'
import { StyleSheet, View } from 'react-native'
import { AppText, Surface } from './themed'
import EntityImage from './entity-image'
import { useAppTheme } from '../theme/theme-context'
import {
  gameAccessibilityLabel,
  gameScore,
  gameStatusLabel,
  gameWinner,
} from '../services/game-display'

export const GAME_CARD_WIDTH = 240

export default function GameCard({ game }) {
  const { theme } = useAppTheme()
  const live = game.status === 'live'
  const basesKnown = ['first', 'second', 'third'].every((base) => game[`${base}_occupied`] != null)
  return (
    <Surface accessible accessibilityLabel={gameAccessibilityLabel(game)} style={styles.card}>
      <View style={styles.header}>
        <AppText variant="label" color={live ? theme.colors.accent : theme.colors.textMuted}>
          {live ? '● LIVE' : 'MLB'}
        </AppText>
        <AppText variant="label" style={styles.status} numberOfLines={1}>
          {gameStatusLabel(game)}
        </AppText>
      </View>
      {['away', 'home'].map((side) => {
        const team = game[`${side}_team`]
        const winner = gameWinner(game, side)
        return (
          <View key={side} style={styles.teamRow}>
            <EntityImage uri={team.logo_url} label={`${team.abbreviation} logo`} size={32} team />
            <AppText style={{ flex: 1, fontWeight: winner ? '800' : '600' }}>
              {team.abbreviation}
            </AppText>
            <AppText
              style={[styles.score, { color: winner ? theme.colors.accent : theme.colors.text }]}
            >
              {gameScore(game, side)}
            </AppText>
          </View>
        )
      })}
      <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
        <AppText
          variant="label"
          color={theme.colors.textMuted}
          numberOfLines={1}
          style={{ flex: 1 }}
        >
          {live && game.outs != null
            ? `${game.outs} ${game.outs === 1 ? 'out' : 'outs'}`
            : game.doubleheader !== 'N'
              ? `Game ${game.game_number}`
              : game.venue_name || 'MLB'}
        </AppText>
        {live && basesKnown && (
          <View style={styles.diamond}>
            {['second', 'third', 'first'].map((base, index) => (
              <View
                key={base}
                style={[
                  styles.base,
                  {
                    top: index === 0 ? 0 : 12,
                    left: index === 0 ? 12 : index === 1 ? 0 : 24,
                    backgroundColor: game[`${base}_occupied`]
                      ? theme.colors.accent
                      : theme.colors.surfaceElevated,
                    borderColor: game[`${base}_occupied`]
                      ? theme.colors.accent
                      : theme.colors.textMuted,
                  },
                ]}
              />
            ))}
          </View>
        )}
      </View>
    </Surface>
  )
}

const styles = StyleSheet.create({
  card: { width: GAME_CARD_WIDTH, padding: 16, minHeight: 182 },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  status: { flexShrink: 1 },
  teamRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  score: { fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    marginTop: 4,
    borderTopWidth: 1,
    minHeight: 36,
  },
  diamond: { width: 36, height: 24 },
  base: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
})
