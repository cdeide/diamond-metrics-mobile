import React from 'react'
import { Pressable, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import SeasonStats, { FieldingStats } from './season-stats'
import { createStatisticsStyles } from './statistics-styles'

export default function PlayerStatistics({
  profile,
  mode,
  onModeChange,
  expanded,
  onExpand,
  retry,
}) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  const stats = mode === 'fielding' ? profile.fielding[0] || profile.batting : profile[mode]
  const failed = Object.values(profile.failed).some(Boolean)
  return (
    <Surface style={styles.panel}>
      <View style={styles.panelHeading}>
        <View style={styles.rowNames}>
          <AppText style={styles.season}>
            {stats?.season ? `${stats.season} REGULAR SEASON` : 'REGULAR SEASON'}
          </AppText>
          <AppText accessibilityRole="header" style={styles.panelTitle}>
            Season stats
          </AppText>
          {expanded && (
            <AppText style={styles.subheading}>
              {profile.player.first_name} {profile.player.last_name}
            </AppText>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Close expanded stats' : 'Expand season stats'}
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
      <View style={styles.tabs} accessibilityRole="tablist">
        {['batting', 'pitching', 'fielding'].map((value) => (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === value }}
            key={value}
            style={[styles.tab, mode === value && styles.selected]}
            onPress={() => onModeChange(value)}
          >
            <AppText style={[styles.tabLabel, mode === value && styles.selectedLabel]}>
              {value}
            </AppText>
          </Pressable>
        ))}
      </View>
      {failed && (
        <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
          <AppText variant="error">Some data could not load. Tap to retry.</AppText>
        </Pressable>
      )}
      {mode === 'fielding' ? (
        <FieldingStats profile={profile} />
      ) : stats ? (
        <SeasonStats key={mode} stats={stats} mode={mode} />
      ) : (
        <AppText style={styles.empty}>
          {profile.failed[mode] ? `Unable to load ${mode} stats` : `No ${mode} stats recorded`}
        </AppText>
      )}
    </Surface>
  )
}
