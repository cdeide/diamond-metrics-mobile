import React from 'react'
import { Pressable, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { roleLabels } from '../../services/player-profile'
import SeasonStats, { FieldingStats } from './season-stats'
import Offense from './offense'
import { createStatisticsStyles } from './statistics-styles'

export default function PlayerStatistics({
  profile,
  modes,
  mode,
  onModeChange,
  expanded,
  onExpand,
  retry,
  onOpenCard,
}) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  const failed = Object.values(profile.failed).some(Boolean)
  return (
    <>
      <View style={styles.panelHeading}>
        {modes.length > 1 ? (
          <View style={styles.tabs} accessibilityRole="tablist">
            {modes.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === value }}
                style={[styles.tab, mode === value && styles.selected]}
                onPress={() => onModeChange(value)}
              >
                <AppText style={[styles.tabLabel, mode === value && styles.selectedLabel]}>
                  {roleLabels[value]}
                </AppText>
              </Pressable>
            ))}
          </View>
        ) : (
          <AppText variant="title">{roleLabels[modes[0]] ?? 'Season stats'}</AppText>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Show player card' : 'Expand season stats'}
          onPress={onExpand}
          style={styles.expand}
        >
          <Ionicons
            name={expanded ? 'contract-outline' : 'expand-outline'}
            size={18}
            color={theme.colors.text}
          />
        </Pressable>
      </View>
      {failed && (
        <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
          <AppText variant="error">Some data could not load. Retry</AppText>
        </Pressable>
      )}
      {!modes.length && !failed && (
        <AppText style={styles.empty}>No stats recorded for this season.</AppText>
      )}
      {mode === 'batting' && <Offense profile={profile} onOpen={onOpenCard} />}
      {mode === 'pitching' && <SeasonStats stats={profile.pitching} mode={mode} />}
      {mode === 'fielding' && (
        <Surface style={styles.panel}>
          <FieldingStats profile={profile} />
        </Surface>
      )}
    </>
  )
}
