import React, { useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../../themed'
import { useAppTheme } from '../../../theme/theme-context'
import { definitions, display } from '../../../services/batting-metrics'

function ColumnArrow({ direction, disabled, onPress }) {
  const {
    theme: { colors },
  } = useAppTheme()
  const next = direction === 'forward'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={next ? 'Next columns' : 'Previous columns'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={styles.arrow}
      onPress={onPress}
    >
      <Ionicons
        name={'chevron-' + direction}
        size={17}
        color={disabled ? colors.border : colors.accent}
      />
    </Pressable>
  )
}

// Only the metrics pan horizontally. Fixed heights keep the year rail aligned with each line.
export default function SeasonTable({ rows, selected, metrics, totals, onYear, onMetric }) {
  const {
    theme: { colors },
  } = useAppTheme()
  const { fontScale } = useWindowDimensions()
  const [width, setWidth] = useState(0)
  const [start, setStart] = useState(0)
  const scroll = useRef(null)
  const trackWidth = useRef(1)
  const scale = Math.max(1, Math.min(fontScale, 1.5))
  const visible = Math.min(metrics.length, Math.max(1, Math.floor(width / (46 * scale))))
  const cellWidth = width ? width / visible : 46 * scale
  const last = metrics.length - visible
  const first = Math.min(start, last)
  const height = 46 * scale
  const all = totals ? [...rows, { stats: totals, year: null }] : rows
  function rowStyle(year) {
    return [
      styles.line,
      { height, borderColor: colors.border },
      year === selected.year && { backgroundColor: colors.accentSoft },
    ]
  }
  const page = (step) =>
    scroll.current?.scrollTo({
      x: Math.max(0, Math.min(last, first + step * visible)) * cellWidth,
      animated: true,
    })
  return (
    <Surface style={styles.surface}>
      <View style={styles.body}>
        <View
          style={{
            width: 64 * scale,
            borderRightWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          }}
        >
          <View style={[styles.center, { height }]}>
            <AppText variant="label" color={colors.textMuted}>
              Year
            </AppText>
          </View>
          {all.map(({ year, team }) => {
            const active = year === selected.year
            const label = year ?? rows.length + ' yrs'
            return (
              <Pressable
                key={label}
                style={[
                  rowStyle(year),
                  styles.center,
                  { flexDirection: 'column' },
                  active && { borderLeftWidth: 3, borderLeftColor: colors.accent },
                ]}
                disabled={!year}
                accessibilityRole={year ? 'button' : 'text'}
                accessibilityLabel={
                  year
                    ? 'Select ' + year + ' season' + (team ? ', ' + team : '')
                    : 'Combined seasons'
                }
                accessibilityState={{ selected: active }}
                onPress={() => onYear(year)}
              >
                <AppText style={styles.year} color={active ? colors.accent : colors.text}>
                  {label}
                </AppText>
                {!!team && (
                  <AppText style={styles.team} color={active ? colors.accent : colors.textMuted}>
                    {team}
                  </AppText>
                )}
              </Pressable>
            )
          })}
        </View>
        <ScrollView
          horizontal
          ref={scroll}
          style={styles.pan}
          showsHorizontalScrollIndicator={false}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          scrollEventThrottle={32}
          onScroll={(e) =>
            setStart(Math.max(0, Math.round(e.nativeEvent.contentOffset.x / cellWidth)))
          }
          directionalLockEnabled
        >
          <View>
            <View style={[styles.body, { height }]}>
              {metrics.map((key) => (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={key + ', ' + definitions[key][0] + ', definition and history'}
                  style={[styles.center, { width: cellWidth }]}
                  onPress={() => onMetric(key)}
                >
                  <AppText
                    variant="label"
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    style={styles.heading}
                    color={key === 'OPS+' ? colors.accent : colors.textMuted}
                  >
                    {key === 'MLB WAR' ? 'MLB\nWAR' : key}
                  </AppText>
                </Pressable>
              ))}
            </View>
            {all.map(({ year, stats }) => (
              <Pressable
                key={year ?? 'combined'}
                accessibilityLabel={[
                  year ?? 'Combined seasons',
                  ...metrics.map(
                    (key) =>
                      key + ' ' + (stats[key] == null ? 'unavailable' : display(key, stats[key])),
                  ),
                ].join(', ')}
                accessibilityRole={year ? 'button' : 'text'}
                accessibilityState={{ selected: year === selected.year }}
                disabled={!year}
                style={rowStyle(year)}
                onPress={() => onYear(year)}
              >
                {metrics.map((key) => (
                  <View key={key} style={[styles.center, { width: cellWidth }]}>
                    <AppText
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        styles.value,
                        (!year || year === selected.year) && styles.bold,
                        stats[key] == null && { color: colors.textMuted },
                      ]}
                    >
                      {display(key, stats[key])}
                    </AppText>
                  </View>
                ))}
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
      {last > 0 && (
        <View style={[styles.line, { borderColor: colors.border, alignItems: 'center' }]}>
          <ColumnArrow direction="back" disabled={first === 0} onPress={() => page(-1)} />
          <Pressable
            accessibilityRole="adjustable"
            accessibilityLabel="Visible stat columns"
            accessibilityValue={{ min: 1, max: last + 1, now: first + 1 }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={(e) => page(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
            style={styles.trackTarget}
            onLayout={(e) => {
              trackWidth.current = e.nativeEvent.layout.width
            }}
            onPress={(e) =>
              scroll.current?.scrollTo({
                x:
                  Math.min(
                    last,
                    Math.max(
                      0,
                      Math.round(
                        (e.nativeEvent.locationX / trackWidth.current) * metrics.length -
                          visible / 2,
                      ),
                    ),
                  ) * cellWidth,
              })
            }
          >
            <View
              pointerEvents="none"
              style={[styles.track, { backgroundColor: colors.surfaceElevated }]}
            >
              <View
                style={[
                  styles.thumb,
                  {
                    backgroundColor: colors.accent,
                    width: (100 * visible) / metrics.length + '%',
                    left: (100 * first) / metrics.length + '%',
                  },
                ]}
              />
            </View>
          </Pressable>
          <AppText style={styles.range} color={colors.textMuted}>
            {first + 1}–{first + visible} of {metrics.length}
          </AppText>
          <ColumnArrow direction="forward" disabled={first === last} onPress={() => page(1)} />
        </View>
      )}
    </Surface>
  )
}
const styles = StyleSheet.create({
  surface: { overflow: 'hidden' },
  body: { flexDirection: 'row' },
  center: { alignItems: 'center', justifyContent: 'center' },
  pan: { flex: 1 },
  line: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  year: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  team: { fontSize: 11, fontWeight: '600' },
  heading: {
    textAlign: 'center',
    fontSize: 11.5,
    textDecorationLine: 'underline',
    textDecorationStyle: 'dotted',
  },
  value: { fontSize: 13.5, fontWeight: '500', fontVariant: ['tabular-nums'], textAlign: 'center' },
  bold: { fontWeight: '700' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  trackTarget: { flex: 1, height: 44, justifyContent: 'center' },
  track: { height: 6, borderRadius: 4 },
  thumb: { height: 6, borderRadius: 4 },
  range: {
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
    marginLeft: 10,
    minWidth: 64,
    textAlign: 'center',
  },
})
