import React from 'react'
import { StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import { AppText, Surface } from './themed'
import EntityImage from './entity-image'
import LiveIndicator from './live-indicator'
import { useAppTheme } from '../theme/theme-context'
import { teamColorBackdrop, teamHighlightColor } from '../theme/color-contrast'
import {
  gameAccessibilityLabel,
  gameBattingSide,
  gameScore,
  gameStatusLabel,
  gameWinner,
} from '../services/game-display'

export const GAME_CARD_WIDTH = 192
export const GAME_CARD_MIN_HEIGHT = 110

export default function GameCard({ game }) {
  const { theme } = useAppTheme()
  const live = game.status === 'live'
  const battingSide = gameBattingSide(game)
  const battingTeam = battingSide ? game[`${battingSide}_team`] : null
  const runnerColor = teamHighlightColor(battingTeam, theme.dark) ?? theme.colors.textMuted
  const basesKnown = ['first', 'second', 'third'].every((base) => game[`${base}_occupied`] != null)
  return (
    <Surface accessible accessibilityLabel={gameAccessibilityLabel(game)} style={styles.card}>
      <View style={styles.header}>
        {live && <LiveIndicator />}
        <AppText variant="label" style={styles.status} numberOfLines={1}>
          {gameStatusLabel(game)}
        </AppText>
      </View>
      {['away', 'home'].map((side) => {
        const team = game[`${side}_team`]
        const winner = gameWinner(game, side)
        const rowColor = winner ? theme.colors.winnerRow : theme.colors.surface
        const scoreColor = winner
          ? (teamHighlightColor(team, theme.dark) ?? theme.colors.text)
          : theme.colors.text
        return (
          <View key={side} style={[styles.teamRow, { backgroundColor: rowColor }]}>
            <EntityImage
              uri={team.logo_url}
              label={`${team.abbreviation} logo`}
              size={20}
              imagePadding={2}
              team
            />
            <View style={styles.teamName}>
              <AppText style={[styles.abbreviation, { fontWeight: winner ? '800' : '600' }]}>
                {team.abbreviation}
              </AppText>
              {battingSide === side && (
                <Image
                  source={
                    theme.dark
                      ? require('../../assets/baseball-dark.svg')
                      : require('../../assets/baseball-light.svg')
                  }
                  style={styles.battingIcon}
                  contentFit="contain"
                  accessible={false}
                />
              )}
            </View>
            <AppText
              style={[
                styles.score,
                {
                  color: scoreColor,
                  // Bold scoreboard numerals use a 2:1 contrast cutoff.
                  backgroundColor: winner
                    ? teamColorBackdrop(scoreColor, rowColor, 2)
                    : 'transparent',
                },
              ]}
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
                    top: index === 0 ? 3 : 11,
                    left: index === 0 ? 11 : index === 1 ? 3 : 19,
                    backgroundColor: game[`${base}_occupied`]
                      ? runnerColor
                      : theme.colors.surfaceElevated,
                    borderColor: theme.colors.textMuted,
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
  card: { width: GAME_CARD_WIDTH, padding: 7, minHeight: GAME_CARD_MIN_HEIGHT },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  status: { flexShrink: 1, marginLeft: 'auto' },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 4,
    marginBottom: 1,
    borderRadius: 7,
  },
  teamName: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  abbreviation: { lineHeight: 20 },
  battingIcon: { width: 14, height: 14 },
  score: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    paddingHorizontal: 3,
    borderRadius: 3,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
    marginTop: 2,
    borderTopWidth: 1,
    minHeight: 24,
  },
  diamond: { width: 28, height: 20 },
  base: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderWidth: 1,
    transform: [{ rotate: '45deg' }],
  },
})
