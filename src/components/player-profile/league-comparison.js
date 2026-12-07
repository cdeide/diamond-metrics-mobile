import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { comparisonMetrics, formatStat, leagueComparison } from '../../services/player-stats'
import { ReferenceCredit } from './source-link'
import { createStatisticsStyles } from './statistics-styles'

function ComparisonRow({ metric, stats }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  const [expanded, setExpanded] = useState(false)
  const value = stats[metric.key]
  const result = leagueComparison(value, metric.lowerIsBetter)
  const [rawKey, rawLabel, digits] = metric.raw
  const raw = formatStat(stats[rawKey], digits)
  const valueLabel = formatStat(value, metric.digits)
  const distance = result?.distance ?? 0
  const positive = result?.direction === 1
  const end = 50 + (result?.direction ?? 0) * distance
  // Both sides share the same distance scale. Only the drawn extent is capped.
  const colors = positive
    ? ['#E4998E', '#E07161', '#D74D41', '#BE302B']
    : ['#91B5DF', '#6B9BCF', '#487FBF', '#3060AB']
  const ink = !result?.direction
    ? theme.colors.textMuted
    : colors[Math.min(3, Math.floor(distance / 8))]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      accessibilityLabel={`${metric.label}, ${valueLabel}. ${result?.label ?? 'Unavailable'}. ${rawLabel} ${raw}. ${metric.description}`}
      onPress={() => setExpanded(!expanded)}
      style={styles.compareRow}
    >
      <View style={styles.compareHeading}>
        <View style={styles.metricNames}>
          <AppText style={styles.indexName}>{metric.label}</AppText>
          <AppText style={styles.rawStat}>
            {rawLabel} {raw}
          </AppText>
        </View>
        <AppText style={styles.indexValue}>{valueLabel}</AppText>
      </View>
      <View style={styles.track}>
        {[25, 75].map((x) => (
          <View key={x} style={[styles.tick, { left: `${x}%` }]} />
        ))}
        {distance > 0 && (
          <View
            style={[
              styles.fill,
              { backgroundColor: ink, left: `${Math.min(end, 50)}%`, width: `${distance}%` },
            ]}
          />
        )}
        <View style={styles.midpoint} />
        {result && <View style={[styles.dot, { left: `${end}%`, backgroundColor: ink }]} />}
      </View>
      {expanded && (
        <AppText style={styles.definition}>
          {result && `${result.label}. `}
          {metric.description}
        </AppText>
      )}
    </Pressable>
  )
}

export default function LeagueComparison({ mode, stats }) {
  const styles = useThemedStyles(createStatisticsStyles)
  return (
    <View style={styles.chart}>
      <AppText accessibilityRole="header" style={styles.sectionHeading}>
        League comparison
      </AppText>
      <AppText style={styles.subheading}>100 is league average</AppText>
      {comparisonMetrics[mode].map((metric) => (
        <ComparisonRow key={metric.key} metric={metric} stats={stats} />
      ))}
      <View style={styles.axis}>
        <AppText style={styles.axisEnd}>Below average</AppText>
        <AppText style={styles.axisMid}>100</AppText>
        <AppText style={[styles.axisEnd, { textAlign: 'right' }]}>Above average</AppText>
      </View>
      <ReferenceCredit
        source={stats.adjusted_stat_source}
        label={mode === 'batting' ? 'OPS+' : 'ERA+'}
      />
    </View>
  )
}
