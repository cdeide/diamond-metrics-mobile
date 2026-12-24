import React, { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../../themed'
import { useAppTheme, useThemedStyles } from '../../../theme/theme-context'
import { change, definitions, display } from '../../../services/batting-metrics'
import { comparisonNote } from '../../../services/batting-history'

function MetricName({ metric, onMetric, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={definitions[metric][0] + ', definition and history'}
      style={style}
      onPress={() => onMetric(metric)}
    >
      <AppText style={base.label}>{metric}</AppText>
    </Pressable>
  )
}

function Sparkline({ series, metric, selected, onYear, width }) {
  const {
    theme: { colors },
  } = useAppTheme()
  const values = series.map((row) => row.stats[metric])
  const known = values.filter(Number.isFinite)
  const low = Math.min(...known)
  const range = Math.max(...known) - low
  const step = width / series.length
  const y = (value) => (range ? 36 - ((value - low) * 26) / range : 23)
  const active = series.indexOf(selected)
  const neighbors = series.map(
    (row) =>
      row.year +
      ', ' +
      (row.stats[metric] == null ? 'unavailable' : display(metric, row.stats[metric])),
  )
  return (
    <Pressable
      style={base.graph}
      accessibilityRole="adjustable"
      accessibilityLabel={metric + ' by season. ' + neighbors.join('. ')}
      accessibilityValue={{ text: String(selected.year) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const row = series[active + (e.nativeEvent.actionName === 'increment' ? 1 : -1)]
        if (row) onYear(row.year)
      }}
      onPress={(e) => {
        const row = series[Math.floor(e.nativeEvent.locationX / step)]
        if (row) onYear(row.year)
      }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View
          style={[
            base.strip,
            { left: active * step, width: step, backgroundColor: colors.accentSoft },
          ]}
        />
        {width > 0 &&
          values.map((v, i) => {
            if (v == null) return null
            const x = (i + 0.5) * step
            const top = y(v)
            const prev = values[i - 1]
            const connected = prev != null && series[i - 1].year === series[i].year - 1
            const dy = connected ? top - y(prev) : 0
            const length = Math.hypot(step, dy)
            const radius = i === active ? 4.5 : 2.5
            return (
              <React.Fragment key={series[i].year}>
                {connected && (
                  <View
                    style={{
                      position: 'absolute',
                      backgroundColor: colors.textMuted,
                      opacity: 0.7,
                      height: 1.5,
                      width: length,
                      left: x - (step + length) / 2,
                      top: top - dy / 2 - 0.75,
                      transform: [{ rotate: Math.atan2(dy, step) + 'rad' }],
                    }}
                  />
                )}
                <View
                  style={{
                    position: 'absolute',
                    left: x - radius,
                    top: top - radius,
                    width: radius * 2,
                    height: radius * 2,
                    borderRadius: radius,
                    backgroundColor: i === active ? colors.accent : colors.textMuted,
                    zIndex: 1,
                  }}
                />
              </React.Fragment>
            )
          })}
      </View>
    </Pressable>
  )
}

export function Trends({ metrics, rows, selected, totals, onYear, onMetric }) {
  const styles = useThemedStyles(createStyles)
  const [width, setWidth] = useState(0)
  const series = rows.slice().reverse()
  return (
    <Surface style={base.panel}>
      <View style={base.row}>
        <View style={base.key}>
          <AppText style={styles.caption}>Stat</AppText>
        </View>
        <View style={base.axis} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {series.map(({ year }, i) => {
            if (
              series.length > 5 &&
              i !== 0 &&
              i !== series.length - 1 &&
              i !== Math.floor(series.length / 2)
            )
              return <View key={year} style={base.year} />
            const chosen = year === selected.year
            return (
              <Pressable
                key={year}
                style={[base.year, chosen && styles.tinted]}
                accessibilityRole="button"
                accessibilityLabel={'Select ' + year}
                accessibilityState={{ selected: chosen }}
                onPress={() => onYear(year)}
              >
                <AppText
                  style={[
                    styles.caption,
                    series.length > 5 && { position: 'absolute', width: 32 },
                    chosen && styles.accent,
                  ]}
                >
                  ’{String(year).slice(-2)}
                </AppText>
              </Pressable>
            )
          })}
        </View>
        <AppText style={[styles.caption, base.num, styles.accent]}>{selected.year}</AppText>
        <AppText style={[styles.caption, base.num]}>{rows.length} yrs</AppText>
      </View>
      <ScrollView nestedScrollEnabled style={base.list}>
        {metrics.map((metric) => (
          <View key={metric} style={[base.row, styles.rule]}>
            <MetricName metric={metric} style={base.key} onMetric={onMetric} />
            <Sparkline {...{ metric, series, selected, onYear, width }} />
            <Pressable
              accessibilityRole="button"
              style={base.yearValues}
              onPress={() => onMetric(metric)}
              accessibilityLabel={[
                metric,
                selected.year,
                display(metric, selected.stats[metric]),
                'combined seasons',
                display(metric, totals[metric]),
              ].join(', ')}
            >
              <AppText numberOfLines={1} adjustsFontSizeToFit style={[base.num, styles.accent]}>
                {display(metric, selected.stats[metric])}
              </AppText>
              <AppText numberOfLines={1} adjustsFontSizeToFit style={base.num}>
                {display(metric, totals[metric])}
              </AppText>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </Surface>
  )
}

export function Compare({ metrics, group, selected, other, onPick, onSwap, onMetric }) {
  const {
    theme: { colors },
  } = useAppTheme()
  const styles = useThemedStyles(createStyles)
  const note = comparisonNote(group, selected, other)
  return (
    <Surface style={base.panel}>
      <View style={base.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Swap seasons"
          onPress={onSwap}
          style={base.swap}
        >
          <Ionicons name="swap-horizontal" size={15} color={colors.accent} />
          <AppText style={styles.link}>Swap</AppText>
        </Pressable>
        {[selected, other].map((row) => (
          <Pressable
            key={row.year}
            accessibilityRole="button"
            accessibilityLabel={(row === selected ? 'Select season, ' : 'Compare with ') + row.year}
            onPress={() => onPick(row === selected ? 'season' : 'other')}
            style={base.year}
          >
            <AppText style={[base.label, row === selected && styles.accent]}>{row.year}</AppText>
            <Ionicons name="chevron-down" size={13} color={colors.textMuted} />
          </Pressable>
        ))}
        <AppText style={styles.delta}>Change</AppText>
      </View>
      <ScrollView nestedScrollEnabled style={base.list}>
        {metrics.map((metric) => (
          <View key={metric} style={[base.row, styles.rule]}>
            <MetricName metric={metric} style={base.compareName} onMetric={onMetric} />
            {[selected, other].map((row) => (
              <View key={row.year} style={[base.year, row === selected && styles.tinted]}>
                <AppText
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[base.figure, row === selected && styles.accent]}
                >
                  {display(metric, row.stats[metric])}
                </AppText>
              </View>
            ))}
            <AppText numberOfLines={1} adjustsFontSizeToFit style={styles.delta}>
              {change(metric, selected.stats[metric], other.stats[metric])}
            </AppText>
          </View>
        ))}
      </ScrollView>
      {note && <AppText style={[styles.rule, styles.note]}>{note}</AppText>}
    </Surface>
  )
}

const base = StyleSheet.create({
  panel: { overflow: 'hidden' },
  list: { maxHeight: 6 * 46 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 46 },
  compareName: { width: '28%', paddingLeft: 10, justifyContent: 'center', minHeight: 46 },
  swap: {
    width: '28%',
    paddingLeft: 9,
    flexDirection: 'row',
    gap: 3,
    minHeight: 46,
    alignItems: 'center',
  },
  label: { fontSize: 13, fontWeight: '600' },
  year: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    flexDirection: 'row',
  },
  key: {
    width: '19%',
    paddingLeft: 8,
    justifyContent: 'center',
    minHeight: 46,
    textAlign: 'left',
    textAlignVertical: 'center',
  },
  figure: { fontSize: 14, fontVariant: ['tabular-nums'] },
  num: { width: 53, textAlign: 'center', fontSize: 13.5, fontVariant: ['tabular-nums'] },
  axis: { flexDirection: 'row', flex: 1, alignSelf: 'stretch' },
  graph: { flex: 1, height: 46 },
  strip: { position: 'absolute', height: '100%' },
  yearValues: { flexDirection: 'row', alignItems: 'center', minHeight: 46 },
})
const createStyles = ({ colors }) =>
  StyleSheet.create({
    rule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    accent: { color: colors.accent, fontWeight: '700' },
    tinted: { backgroundColor: colors.accentSoft },
    caption: { fontSize: 12, color: colors.textMuted, fontWeight: '600', textAlign: 'center' },
    link: { fontWeight: '600', fontSize: 12, color: colors.accent },
    delta: {
      flex: 1,
      textAlign: 'center',
      fontSize: 13,
      color: colors.textMuted,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    note: { fontSize: 14, fontWeight: '500', padding: 14 },
  })
