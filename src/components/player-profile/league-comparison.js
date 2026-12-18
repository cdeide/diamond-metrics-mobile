import React, { useState } from 'react'
import { Platform, Pressable, View } from 'react-native'
import { AppText, Surface } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { comparisonMetrics, formatStat, leagueComparison } from '../../services/player-stats'
import { ReferenceCredit } from './source-link'
import { createStatisticsStyles } from './statistics-styles'

function ComparisonRow({ metric, stats, blue, red }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  const [expanded, setExpanded] = useState(false)
  const value = stats[metric.key]
  const result = leagueComparison(value, metric.lowerIsBetter)
  const [rawKey, rawLabel, digits] = metric.raw
  const raw = formatStat(stats[rawKey], digits)
  const label = formatStat(value, metric.digits)
  const distance = result?.distance ?? 0
  const end = 50 + (result?.direction ?? 0) * distance
  const positive = end > 50
  const hue = positive ? red : blue
  const gradient = `linear-gradient(to ${positive ? 'right' : 'left'}, transparent, ${hue})`
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${metric.label} ${label}. ${result?.label ?? 'Unavailable'}. ${rawLabel} ${raw}. ${metric.description}`}
        onPress={() => setExpanded(!expanded)}
        style={styles.compareRow}
      >
        <AppText style={styles.indexName}>{metric.label}</AppText>
        <View style={styles.track}>
          {distance > 0 && (
            <View
              style={[
                styles.fill,
                {
                  left: `${Math.min(end, 50)}%`,
                  width: `${distance}%`,
                  opacity: 0.45 + distance / 100,
                },
                Platform.OS === 'web'
                  ? { backgroundImage: gradient }
                  : { experimental_backgroundImage: gradient },
              ]}
            />
          )}
          <View style={styles.midpoint} />
          {result && (
            <View
              style={[
                styles.dot,
                {
                  left: `${end}%`,
                  backgroundColor: distance ? hue : theme.colors.textMuted,
                  opacity: 0.72 + distance / 180,
                },
              ]}
            />
          )}
        </View>
        <AppText style={styles.indexValue}>{label}</AppText>
      </Pressable>
      {expanded && (
        <AppText style={styles.definition}>
          {rawLabel} {raw} · {metric.description}
        </AppText>
      )}
    </View>
  )
}

export default function LeagueComparison({ mode, stats }) {
  const styles = useThemedStyles(createStatisticsStyles)
  const { theme } = useAppTheme()
  const blue = theme.dark ? '#70AFFF' : '#2563AB'
  const red = theme.dark ? '#FF6377' : '#C02D40'
  const offense = mode === 'batting'
  return (
    <Surface style={styles.chart}>
      {offense && (
        <View style={styles.slash}>
          {['avg', 'obp', 'slg'].map((key, i) => (
            <React.Fragment key={key}>
              {i > 0 && <AppText style={styles.separator}>/</AppText>}
              <View style={styles.rate}>
                <AppText numberOfLines={1} adjustsFontSizeToFit style={styles.slashValue}>
                  {formatStat(stats[key], 3)}
                </AppText>
                <AppText style={styles.statLabel}>{key.toUpperCase()}</AppText>
              </View>
            </React.Fragment>
          ))}
        </View>
      )}
      <View style={styles.panelHeading}>
        <AppText accessibilityRole="header" style={styles.sectionHeading}>
          {offense ? 'Batting' : 'Pitching'} vs. league
        </AppText>
        {stats.pa != null && <AppText style={styles.subheading}>{stats.pa} PA</AppText>}
      </View>
      {comparisonMetrics[mode].map((metric) => (
        <ComparisonRow key={metric.key} metric={metric} stats={stats} blue={blue} red={red} />
      ))}
      <View style={styles.axis}>
        <AppText style={styles.axisEnd}>
          <AppText color={blue} variant="label">
            ●{' '}
          </AppText>
          Below
        </AppText>
        <AppText style={styles.axisMid}>100 · MLB avg</AppText>
        <AppText style={[styles.axisEnd, { textAlign: 'right' }]}>
          Above
          <AppText color={red} variant="label">
            {' '}
            ●
          </AppText>
        </AppText>
      </View>
      {!offense && <ReferenceCredit source={stats.adjusted_stat_source} label="ERA+" />}
    </Surface>
  )
}
