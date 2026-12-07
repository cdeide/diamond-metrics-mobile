import React from 'react'
import { Alert, Linking, Pressable, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { statGroups, formatStat, referenceMetrics } from '../../services/player-stats'
import { createStatisticsStyles } from './styles'

function MetricCard({ metric, stats, featured = false, onExplain }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  const [key, label, description, digits] = metric
  const value = formatStat(stats?.[key], digits)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}. ${description}`}
      onPress={() => onExplain(`${label} — ${description}`)}
      style={({ pressed }) => [
        styles.metric,
        featured && styles.featured,
        pressed && { opacity: 0.7 },
      ]}
    >
      <AppText variant="label" color={featured ? theme.colors.accent : theme.colors.textMuted}>
        {label}
      </AppText>
      <AppText style={[styles.value, featured && styles.featuredValue]}>{value}</AppText>
      {!featured && (
        <AppText variant="caption" style={styles.metricDescription}>
          {description}
        </AppText>
      )}
    </Pressable>
  )
}

function ReferenceCredit({ label, source }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  return (
    <Pressable
      accessibilityRole="link"
      style={styles.sourceLink}
      onPress={() =>
        Linking.openURL('https://www.baseball-reference.com/about/war_explained.shtml').catch(() =>
          Alert.alert('Unable to open Baseball-Reference'),
        )
      }
    >
      <AppText variant="caption" color={theme.colors.accent}>
        {label ? label + ' · ' : ''}
        {source.source} · Release {source.release_date}
      </AppText>
    </Pressable>
  )
}

export default function PlayerStatistics({ profile, mode, onModeChange, explanation, onExplain }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  const stats = profile[mode]
  const groups = statGroups[mode]
  const supplemental = referenceMetrics(stats, mode)

  return (
    <>
      <View style={styles.tabs}>
        {['batting', 'pitching'].map((value) => (
          <Pressable
            key={value}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === value }}
            onPress={() => onModeChange(value)}
            style={[styles.tab, mode === value && styles.activeTab]}
          >
            <AppText
              color={mode === value ? theme.colors.accent : theme.colors.textMuted}
              style={styles.tabText}
            >
              {value.toUpperCase()}
            </AppText>
          </Pressable>
        ))}
      </View>
      {stats ? (
        <>
          <View style={styles.grid}>
            {groups.featured.map((metric) => (
              <MetricCard
                key={metric[0]}
                metric={metric}
                stats={stats}
                featured
                onExplain={onExplain}
              />
            ))}
          </View>
          <Surface style={styles.insight}>
            <Ionicons name="analytics-outline" size={22} color={theme.colors.accent} />
            <View style={{ flex: 1 }}>
              <AppText variant="label" color={theme.colors.accent}>
                THE SCOUTING DESK
              </AppText>
              <AppText accessibilityLiveRegion="polite" style={styles.insightText}>
                {explanation}
              </AppText>
              <AppText variant="caption" color={theme.colors.textMuted}>
                {stats.season
                  ? `${stats.season} regular-season totals`
                  : 'Season information unavailable'}
                {stats.imported_at
                  ? ` · Updated ${new Date(stats.imported_at).toLocaleString()}`
                  : ''}
              </AppText>
            </View>
          </Surface>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            BY THE NUMBERS
          </AppText>
          <View style={styles.grid}>
            {groups.standard.map((metric) => (
              <MetricCard key={metric[0]} metric={metric} stats={stats} onExplain={onExplain} />
            ))}
          </View>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            BEYOND THE BOX SCORE
          </AppText>
          <View style={styles.grid}>
            {groups.advanced.map((metric) => (
              <MetricCard key={metric[0]} metric={metric} stats={stats} onExplain={onExplain} />
            ))}
          </View>
          {stats.adjusted_stat_source && (
            <ReferenceCredit
              label={mode === 'batting' ? 'OPS+' : 'ERA+'}
              source={stats.adjusted_stat_source}
            />
          )}
          {supplemental.length > 0 && (
            <>
              <AppText accessibilityRole="header" style={styles.sectionTitle}>
                {mode === 'batting' ? 'VALUE AND DEFENSE' : 'PITCHING VALUE'}
              </AppText>
              <View style={styles.grid}>
                {supplemental.map((metric) => (
                  <MetricCard key={metric[0]} metric={metric} stats={stats} onExplain={onExplain} />
                ))}
              </View>
              <ReferenceCredit source={stats.component_stat_source} />
            </>
          )}
        </>
      ) : (
        <Surface style={styles.empty}>
          <Ionicons name="baseball-outline" size={36} color={theme.colors.accent} />
          <AppText variant="title">
            {profile.failed[mode] ? `Unable to load ${mode} stats` : `No ${mode} stats recorded`}
          </AppText>
          <AppText variant="muted">
            {profile.failed[mode]
              ? 'Use the retry button above to try again.'
              : 'Stats will appear here when available.'}
          </AppText>
        </Surface>
      )}
    </>
  )
}
