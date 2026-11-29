import React, { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { AppText } from '../themed'
import EntityImage from '../entity-image'
import { usePlayerPicker } from '../../hooks/use-player-picker'
import { useThemedStyles } from '../../theme/theme-context'
import { AuthButton, AuthField, AuthFeedback } from './controls'

function PlayerGroup({ title, players, source, picks, onToggle, disabled, styles }) {
  if (!players.length) return null
  return (
    <View style={styles.section}>
      <AppText variant="label">{title}</AppText>
      <View style={styles.grid}>
        {players.map((player) => {
          const selected = picks.some((pick) => pick.id === player.id)
          return (
            <Pressable
              key={player.id}
              disabled={disabled}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected, disabled }}
              accessibilityLabel={player.name + ', ' + player.team + ', ' + player.position}
              style={[styles.card, selected && styles.selected]}
              onPress={() => onToggle(player, source)}
            >
              <View style={styles.cardHeader}>
                <EntityImage
                  uri={player.photo_url}
                  label={player.name}
                  size={40}
                  fallbackLabel={player.name
                    .split(' ')
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join('')}
                />
                <AppText variant="label" style={styles.selectionMark}>
                  {selected ? '✓' : '+'}
                </AppText>
              </View>
              <AppText variant="label">{player.name}</AppText>
              <AppText variant="caption">
                {player.team} · {player.position}
              </AppText>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default function PlayerPicker({ teamId, picks, disabled, onToggle, onContinue }) {
  const [query, setQuery] = useState('')
  const { result, searching, retry } = usePlayerPicker(teamId, query)
  const styles = useThemedStyles(createStyles)
  const groupProps = { picks, disabled, onToggle, styles }
  const data = result?.data
  return (
    <View style={styles.section}>
      <AuthField
        label="Search players by name"
        placeholder="First or last name"
        maxLength={120}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {picks.length > 0 && (
        <View style={styles.section}>
          <AppText variant="label" accessibilityLiveRegion="polite">
            Your picks · {picks.length}
          </AppText>
          <View style={styles.grid}>
            {picks.map((pick) => (
              <Pressable
                key={pick.id}
                accessibilityRole="button"
                accessibilityLabel={'Remove ' + pick.name}
                disabled={disabled}
                onPress={() => onToggle(pick, pick.source)}
                style={styles.chip}
              >
                <AppText variant="caption">{pick.name} ×</AppText>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <AuthFeedback busy={!result} error={result?.error} />
      {result?.error && <AuthButton secondary label="Try again" onPress={retry} />}
      {data &&
        (searching ? (
          data.length ? (
            <PlayerGroup {...groupProps} title="Search results" players={data} source="search" />
          ) : (
            <AppText variant="muted">No players found. Try another name.</AppText>
          )
        ) : (
          <>
            <PlayerGroup
              {...groupProps}
              title={data.team.length ? 'From ' + data.team[0].team : 'From your team'}
              players={data.team}
              source="team"
            />
            <PlayerGroup
              {...groupProps}
              title="Around the league"
              players={data.league}
              source="league"
            />
            {!data.team.length && !data.league.length && (
              <AppText variant="muted">
                No suggestions yet. Search for a player or skip this step.
              </AppText>
            )}
          </>
        ))}
      <AuthButton
        label={picks.length ? 'Continue' : 'Skip for now'}
        disabled={disabled}
        onPress={onContinue}
      />
    </View>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    section: { gap: theme.spacing.sm },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
    card: {
      width: '48%',
      flexGrow: 0,
      padding: theme.spacing.sm,
      gap: 4,
      borderRadius: theme.radii.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceElevated,
    },
    selected: { borderColor: theme.colors.accent, backgroundColor: theme.colors.surface },
    cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    selectionMark: { marginEnd: theme.spacing.sm },
    chip: {
      minHeight: 44,
      maxWidth: '100%',
      justifyContent: 'center',
      paddingHorizontal: 12,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: theme.colors.accent,
    },
  })
