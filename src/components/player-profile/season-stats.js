import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../themed'
import { formatStat, mlbWar, referenceMetrics, statGroups } from '../../services/player-stats'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import LeagueComparison from './league-comparison'
import { ReferenceCredit } from './source-link'
import { createStatisticsStyles } from './statistics-styles'

function MetricLine({ metrics, stats }) {
  const styles = useThemedStyles(createStatisticsStyles)
  const [activeKey, setActiveKey] = useState(null)
  const active = metrics.find(([key]) => key === activeKey)
  return (
    <View>
      <View style={styles.metricLine}>
        {metrics.map(([key, label, description, digits]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ expanded: key === activeKey }}
            accessibilityLabel={`${label} ${formatStat(stats[key], digits)}. ${description}`}
            onPress={() => setActiveKey(key === activeKey ? null : key)}
            style={styles.metricCell}
          >
            <AppText style={styles.statLabel}>{label}</AppText>
            <AppText style={styles.statValue}>{formatStat(stats[key], digits)}</AppText>
          </Pressable>
        ))}
      </View>
      {active && (
        <AppText accessibilityLiveRegion="polite" style={styles.definition}>
          {active[1]} · {active[2]}
        </AppText>
      )}
    </View>
  )
}

function StatRow({ label, description, value }) {
  const styles = useThemedStyles(createStatisticsStyles)
  return (
    <View
      accessible
      accessibilityLabel={`${label}. ${description}. ${value}`}
      style={styles.statRow}
    >
      <View style={styles.rowNames}>
        <AppText style={styles.rowLabel}>{label}</AppText>
        <AppText style={styles.subheading}>{description}</AppText>
      </View>
      <AppText style={styles.rowValue}>{value}</AppText>
    </View>
  )
}

function StatDisclosure({ label, metrics, stats }) {
  const [open, setOpen] = useState(false)
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  return (
    <View style={styles.disclosure}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.disclosureButton}
      >
        <AppText style={styles.sectionHeading}>{label}</AppText>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={theme.colors.textMuted}
        />
      </Pressable>
      {open &&
        metrics.map(([key, short, description, digits]) => (
          <StatRow
            key={key}
            label={short}
            description={description}
            value={formatStat(stats[key], digits)}
          />
        ))}
    </View>
  )
}

export function SnapshotCredit({ stats }) {
  const styles = useThemedStyles(createStatisticsStyles)
  const text = [
    stats.source === 'mlb' ? 'MLB' : stats.source,
    stats.imported_at && `Updated ${new Date(stats.imported_at).toLocaleDateString()}`,
  ]
    .filter(Boolean)
    .join(' · ')
  return text ? <AppText style={styles.subheading}>{text}</AppText> : null
}

export default function SeasonStats({ stats, mode }) {
  const styles = useThemedStyles(createStatisticsStyles)
  const groups = statGroups[mode]
  const referenceWins = referenceMetrics(stats, 'value')
  return (
    <>
      <LeagueComparison stats={stats} mode={mode} />
      <Surface style={styles.panel}>
        <View style={styles.section}>
          <AppText accessibilityRole="header" style={styles.sectionHeading}>
            Season line
          </AppText>
          <MetricLine metrics={groups.seasonLine} stats={stats} />
        </View>
        <View style={styles.section}>
          <AppText accessibilityRole="header" style={styles.sectionHeading}>
            Player value
          </AppText>
          <MetricLine metrics={[mlbWar, ...referenceWins]} stats={stats} />
          {referenceWins.length > 0 && (
            <ReferenceCredit
              label={referenceWins.map(([, label]) => label).join(', ')}
              source={stats.component_stat_source}
            />
          )}
        </View>
        <StatDisclosure label="Traditional stats" metrics={groups.standard} stats={stats} />
        <StatDisclosure label="Advanced stats" metrics={groups.advanced} stats={stats} />
        <SnapshotCredit stats={stats} />
      </Surface>
    </>
  )
}

export function FieldingStats({ profile }) {
  const styles = useThemedStyles(createStatisticsStyles)
  const { batting, fielding, failed } = profile
  const defensiveMetrics = referenceMetrics(batting, 'defense')
  const hasRuns = batting?.fielding_runs != null
  const hasStats = hasRuns || defensiveMetrics.length > 0 || fielding.length > 0
  return (
    <>
      {(hasRuns || defensiveMetrics.length > 0) && (
        <View style={styles.section}>
          <AppText accessibilityRole="header" style={styles.sectionHeading}>
            Defensive runs
          </AppText>
          {hasRuns && (
            <StatRow
              label="Fielding runs"
              description="MLB fielding contribution, in runs"
              value={formatStat(batting.fielding_runs, 1)}
            />
          )}
          {defensiveMetrics.map(([key, label, description]) => (
            <StatRow
              key={key}
              label={label}
              description={description}
              value={formatStat(batting[key])}
            />
          ))}
          {defensiveMetrics.length > 0 && (
            <ReferenceCredit
              label={defensiveMetrics.map(([, label]) => label).join(', ')}
              source={batting.component_stat_source}
            />
          )}
          <SnapshotCredit stats={batting} />
        </View>
      )}
      {fielding.length > 0 && (
        <View style={styles.section}>
          <AppText accessibilityRole="header" style={styles.sectionHeading}>
            Ultimate Zone Rating
          </AppText>
          <AppText style={styles.subheading}>
            Runs saved relative to an average fielder at the same position.
          </AppText>
          {fielding.map((split) => (
            <StatRow
              key={split.id}
              label={split.position}
              description={split.team_label}
              value={formatStat(split.uzr, 1)}
            />
          ))}
          <SnapshotCredit stats={fielding[0]} />
        </View>
      )}
      {!hasStats && (
        <AppText style={styles.empty}>
          {failed.batting || failed.fielding
            ? 'Unable to load fielding stats'
            : 'No fielding stats recorded'}
        </AppText>
      )}
    </>
  )
}
