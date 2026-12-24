import React from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../../themed'
import { useAppTheme, useThemedStyles } from '../../../theme/theme-context'
import { sections, definitions, display, relativeToLeague } from '../../../services/batting-metrics'
import { SnapshotCredit } from '../season-stats'
import { ReferenceCredit } from '../source-link'

export function SourceNotes({ selected }) {
  const styles = useThemedStyles(createStyles)
  const { batting, date, stats } = selected
  const wins = ['bWAR', 'WAA'].filter((key) => stats[key] != null)
  return (
    <View style={styles.sources}>
      <AppText accessibilityRole="header" style={styles.heading}>
        {selected.year} sources &amp; dates
      </AppText>
      {date && <AppText style={styles.caption}>MLB · Snapshot {date}</AppText>}
      {batting && (!date || batting.imported_at || batting.source !== 'mlb') && (
        <SnapshotCredit stats={batting} />
      )}
      {stats['OPS+'] != null && (
        <ReferenceCredit label="OPS+" source={batting?.adjusted_stat_source} />
      )}
      {wins.length > 0 && (
        <ReferenceCredit label={wins.join(', ')} source={batting?.component_stat_source} />
      )}
      {!date &&
        !batting?.source &&
        !batting?.imported_at &&
        !batting?.component_stat_source &&
        !batting?.adjusted_stat_source && (
          <AppText style={styles.caption}>Source unavailable</AppText>
        )}
    </View>
  )
}

export function MetricTile({ metric, selected, onMetric, large = false }) {
  const styles = useThemedStyles(createStyles)
  const value = selected.stats[metric]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        definitions[metric][0] +
        ', ' +
        (value == null ? 'unavailable' : display(metric, value)) +
        ', definition and history'
      }
      onPress={() => onMetric(metric)}
      style={[styles.tile, large && styles.large]}
    >
      {!large && <AppText style={styles.caption}>{metric}</AppText>}
      <AppText
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.value, large && styles.lead, metric === 'OPS' && styles.accent]}
      >
        {display(metric, value)}
      </AppText>
      {large && <AppText style={styles.caption}>{metric}</AppText>}
    </Pressable>
  )
}

export function FullBreakdown({ profile, selected, onMetric }) {
  const styles = useThemedStyles(createStyles)
  return (
    <>
      <AppText style={styles.subheading}>
        {profile.player.first_name} {profile.player.last_name} · Regular season
      </AppText>
      <Surface style={styles.panel}>
        {sections.map(([label, ...lines]) => (
          <View key={label}>
            <AppText style={styles.section} accessibilityRole="header">
              {label}
            </AppText>
            {lines.map((line) => (
              <View key={line.join()} style={styles.row}>
                {line.map((metric) => (
                  <MetricTile key={metric} {...{ metric, selected, onMetric }} />
                ))}
              </View>
            ))}
          </View>
        ))}
      </Surface>
      <AppText style={styles.caption}>— Unavailable</AppText>
      <SourceNotes selected={selected} />
    </>
  )
}

export function BreakdownLink({ selected, onPress }) {
  const {
    theme: { colors },
  } = useAppTheme()
  const styles = useThemedStyles(createStyles)
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Ionicons name="list" size={18} color={colors.accent} />
      <AppText style={[styles.heading, styles.accent, { flex: 1 }]}>
        {selected.year} full breakdown
      </AppText>
      <Ionicons name="chevron-forward" size={16} color={colors.accent} />
    </Pressable>
  )
}

export function MetricHistory({ metric, selected, rows, totals, onYear, onFull }) {
  const styles = useThemedStyles(createStyles)
  const [name, definition] = definitions[metric]
  const known = rows.map((row) => row.stats[metric]).filter(Number.isFinite)
  const min = Math.min(0, ...known)
  const range = Math.max(0, ...known) - min || 1
  const highs = rows
    .filter((row) => row.stats[metric] === Math.max(...known))
    .map((row) => row.year)
  const indexed = ['OPS+', 'wRC+'].includes(metric)
  return (
    <>
      <AppText variant="title" accessibilityRole="header">
        {name}
      </AppText>
      <AppText style={styles.description}>{definition}</AppText>
      <Surface style={styles.panel}>
        <View style={styles.row}>
          <AppText style={styles.col}>Year</AppText>
          <AppText style={styles.col}>PA</AppText>
          <View style={styles.bar} />
          <AppText style={styles.col}>{metric}</AppText>
        </View>
        {rows.map((row) => {
          const value = row.stats[metric]
          const active = row === selected
          return (
            <Pressable
              key={row.year}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={
                row.year +
                ', ' +
                metric +
                ' ' +
                (value == null ? 'unavailable' : display(metric, value)) +
                ', plate appearances ' +
                (row.stats.PA ?? 'unavailable')
              }
              onPress={() => onYear(row.year)}
              style={[styles.row, active && styles.selected]}
            >
              <AppText style={[styles.col, active && styles.accent]}>{row.year}</AppText>
              <AppText style={styles.col}>{row.stats.PA ?? '—'}</AppText>
              <View style={styles.bar}>
                {value != null && (
                  <View
                    style={[
                      styles.fill,
                      active && styles.activeFill,
                      {
                        left: ((Math.min(0, value) - min) * 100) / range + '%',
                        width: (Math.abs(value) * 100) / range + '%',
                      },
                    ]}
                  />
                )}
              </View>
              <AppText
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.col, active && styles.accent]}
              >
                {display(metric, value)}
              </AppText>
            </Pressable>
          )
        })}
        {known.length > 1 && (
          <View style={styles.footer}>
            <AppText style={styles.caption}>High · {highs.join(', ')}</AppText>
            {totals?.[metric] != null && (
              <AppText style={styles.caption}>
                {rows.length} yrs · {display(metric, totals[metric])}
              </AppText>
            )}
          </View>
        )}
      </Surface>
      {indexed && (
        <AppText style={styles.heading}>
          {selected.year} · {relativeToLeague(selected.stats[metric])}
        </AppText>
      )}
      <BreakdownLink selected={selected} onPress={onFull} />
      <SourceNotes selected={selected} />
    </>
  )
}

const createStyles = ({ colors }) =>
  StyleSheet.create({
    panel: { overflow: 'hidden' },
    subheading: { fontSize: 14, fontWeight: '600', color: colors.textMuted },
    heading: { fontSize: 15, fontWeight: '700' },
    description: { fontSize: 15, lineHeight: 22 },
    link: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      minHeight: 44,
      paddingHorizontal: 4,
    },
    row: {
      flexDirection: 'row',
      minHeight: 46,
      alignItems: 'center',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    tile: {
      flex: 1,
      minHeight: 49,
      paddingVertical: 5,
      gap: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    large: { minHeight: 64, paddingVertical: 9 },
    caption: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
    value: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
    lead: { fontSize: 22, letterSpacing: -0.4 },
    accent: { color: colors.accent, fontWeight: '700' },
    section: {
      backgroundColor: colors.surfaceElevated,
      fontSize: 14,
      fontWeight: '700',
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    col: {
      width: '21%',
      fontSize: 13,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    selected: { backgroundColor: colors.accentSoft },
    bar: { flex: 1 },
    fill: { height: 6, backgroundColor: colors.textMuted, borderRadius: 6 },
    activeFill: { backgroundColor: colors.accent },
    footer: {
      flexDirection: 'row',
      padding: 12,
      flexWrap: 'wrap',
      gap: 8,
      justifyContent: 'space-between',
    },
    sources: { gap: 4, paddingHorizontal: 4 },
  })
