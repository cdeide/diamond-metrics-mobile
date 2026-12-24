import React, { useState } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../components/themed'
import { SeasonButton } from '../components/player-profile/season-picker'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'
import useBattingHistory from '../hooks/use-batting-history'
import { comparisonSeason } from '../services/batting-history'
import { groups, metricsFor, relativeToLeague } from '../services/batting-metrics'
import SeasonTable from '../components/player-profile/basic-stats/season-table'
import { Trends, Compare } from '../components/player-profile/basic-stats/season-views'
import {
  MetricTile,
  BreakdownLink,
  FullBreakdown,
  MetricHistory,
  SourceNotes,
} from '../components/player-profile/basic-stats/breakdown'

function Summary({ profile, selected, onMetric }) {
  const styles = useThemedStyles(createStyles)
  const {
    theme: { colors },
  } = useAppTheme()
  const { player, team } = profile
  const { stats } = selected
  const index = stats['OPS+'] == null && stats['wRC+'] != null ? 'wRC+' : 'OPS+'
  const context = [team?.abbreviation, player.position, 'Regular season']
    .filter(Boolean)
    .join(' · ')
  return (
    <>
      <View style={styles.identity}>
        <View style={styles.diamond}>
          <AppText style={styles.jersey}>{player.jersey_number ?? '—'}</AppText>
        </View>
        <View style={styles.name}>
          <AppText variant="title">
            {player.first_name} {player.last_name}
          </AppText>
          <AppText style={styles.caption}>{context}</AppText>
        </View>
        <View style={styles.sample}>
          <AppText style={styles.count}>{stats.PA ?? '—'} PA</AppText>
          <AppText style={styles.caption}>{stats.G ?? '—'} games</AppText>
        </View>
      </View>
      <Surface>
        <View style={styles.line}>
          {['AVG', 'OBP', 'SLG', 'OPS'].map((metric) => (
            <MetricTile key={metric} {...{ metric, selected, onMetric }} large />
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={() => onMetric(index)} style={styles.index}>
          <AppText style={styles.accent}>
            {stats[index] ?? '—'} {index}
          </AppText>
          <AppText style={[styles.description, styles.flex]}>
            {relativeToLeague(stats[index])}
          </AppText>
          <Ionicons name="chevron-forward" size={15} color={colors.textMuted} />
        </Pressable>
      </Surface>
    </>
  )
}

const modes = {
  Table: 'grid-outline',
  Trends: 'trending-up-outline',
  Compare: 'git-compare-outline',
}
function Tabs({ choices, selected, onSelect, icons }) {
  const styles = useThemedStyles(createStyles)
  const {
    theme: { colors },
  } = useAppTheme()
  return (
    <View accessibilityRole="tablist" style={icons ? styles.tabs : styles.filters}>
      {choices.map((choice) => {
        const active = choice === selected
        return (
          <Pressable
            key={choice}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(choice)}
            style={[
              styles.tab,
              icons && styles.mode,
              active && (icons ? styles.current : styles.pill),
            ]}
          >
            {icons && (
              <Ionicons
                name={modes[choice]}
                size={16}
                color={active ? colors.accent : colors.textMuted}
              />
            )}
            <AppText
              numberOfLines={1}
              adjustsFontSizeToFit
              style={[
                styles.tabText,
                icons && styles.modeText,
                active && styles.bold,
                active && icons && styles.accent,
              ]}
            >
              {choice}
            </AppText>
          </Pressable>
        )
      })}
    </View>
  )
}

function SeasonList({ rows, chosen, onSelect }) {
  const styles = useThemedStyles(createStyles)
  const {
    theme: { colors },
  } = useAppTheme()
  return rows.map(({ year, team }) => (
    <Pressable
      key={year}
      accessibilityRole="button"
      accessibilityState={{ selected: year === chosen }}
      style={styles.choice}
      onPress={() => onSelect(year)}
    >
      <AppText style={year === chosen && styles.accent}>
        {[year, team].filter(Boolean).join(' · ')}
      </AppText>
      {year === chosen && <Ionicons name="checkmark" size={20} color={colors.accent} />}
    </Pressable>
  ))
}

function StatsView({ mode, group, history, selected, other, onPick, onSwap, onYear, onMetric }) {
  const { rows, totals, status, retry } = history
  const metrics = metricsFor(group, mode)
  const shared = { metrics, rows, totals, selected, onYear, onMetric }
  const styles = useThemedStyles(createStyles)
  const {
    theme: { colors },
  } = useAppTheme()
  return (
    <>
      {status === 'loading' && (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <AppText style={styles.caption}>Loading seasons…</AppText>
        </View>
      )}
      {status === 'failed' && (
        <Pressable accessibilityRole="button" onPress={retry} style={styles.choice}>
          <AppText variant="error">History unavailable. Retry</AppText>
        </Pressable>
      )}
      {mode === 'Table' && <SeasonTable key={group} {...shared} />}
      {mode !== 'Table' && !other && status === 'ready' && (
        <Surface style={styles.message}>
          <AppText style={styles.description}>
            Only one season is available. Trends and comparisons need at least two seasons.
          </AppText>
        </Surface>
      )}
      {mode === 'Trends' && other && <Trends key={group} {...shared} />}
      {mode === 'Compare' && other && (
        <Compare key={group} {...{ group, metrics, selected, other, onPick, onSwap, onMetric }} />
      )}
    </>
  )
}

export default function BasicStatsScreen({ profile, onClose }) {
  const styles = useThemedStyles(createStyles)
  const {
    theme: { colors },
  } = useAppTheme()
  const history = useBattingHistory(profile)
  const { rows, totals } = history
  const [year, setYear] = useState(profile.season)
  const [baseline, setBaseline] = useState(null)
  const [picker, setPicker] = useState(null)
  const [mode, setMode] = useState('Table')
  const [group, setGroup] = useState('Key')
  const [full, setFull] = useState(false)
  const [metric, setMetric] = useState(null)
  const selected = rows.find((row) => row.year === year) ?? rows[0]
  const other = comparisonSeason(rows, year, baseline)
  const page = full ? 'Full breakdown' : 'Basic Stats'
  const pickerTitle = picker === 'other' ? 'Compare with' : 'Select season'
  const title = picker ? pickerTitle : (metric ?? page)
  const parentLabel = full ? 'Stats' : 'Offense'
  const backLabel = picker || metric ? 'Back' : parentLabel
  function back() {
    if (picker) setPicker(null)
    else if (metric) setMetric(null)
    else if (full) setFull(false)
    else onClose()
  }
  function choose(next) {
    if (picker === 'other') {
      if (next === year) setYear(other.year)
      setBaseline(next)
    } else {
      if (next === baseline) setBaseline(year)
      setYear(next)
    }
    setPicker(null)
  }
  function swap() {
    setYear(other.year)
    setBaseline(year)
  }
  function showFull() {
    setMetric(null)
    setFull(true)
  }
  const main = !picker && !metric && !full
  return (
    <Modal visible animationType="slide" onRequestClose={back}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              style={styles.back}
              onPress={back}
            >
              <Ionicons name="chevron-back" size={19} color={colors.accent} />
              <AppText style={styles.accent}>{backLabel}</AppText>
            </Pressable>
            <AppText
              accessibilityRole="header"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.title}
            >
              {title}
            </AppText>
            <View style={styles.right}>
              {!picker && <SeasonButton year={year} onPress={() => setPicker('season')} />}
            </View>
          </View>
          <ScrollView
            key={title}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {picker && (
              <SeasonList
                rows={rows}
                chosen={picker === 'other' ? other.year : year}
                onSelect={choose}
              />
            )}
            {!picker && metric && (
              <MetricHistory
                {...{ metric, selected, rows, totals }}
                onYear={choose}
                onFull={showFull}
              />
            )}
            {!picker && !metric && full && (
              <FullBreakdown {...{ profile, selected }} onMetric={setMetric} />
            )}
            {main && (
              <>
                <Summary {...{ profile, selected }} onMetric={setMetric} />
                <Tabs choices={Object.keys(modes)} selected={mode} onSelect={setMode} icons />
                <Tabs choices={Object.keys(groups)} selected={group} onSelect={setGroup} />
                <StatsView
                  {...{ mode, group, history, selected, other }}
                  onPick={setPicker}
                  onSwap={swap}
                  onYear={choose}
                  onMetric={setMetric}
                />
                <BreakdownLink selected={selected} onPress={showFull} />
                <AppText style={styles.caption}>
                  — Unavailable{totals ? ' · Totals cover the seasons shown.' : ''}
                </AppText>
                <SourceNotes selected={selected} />
              </>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  )
}

const createStyles = ({ colors }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    container: { flex: 1, width: '100%', maxWidth: 820, alignSelf: 'center' },
    flex: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 48,
      paddingHorizontal: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    back: { minHeight: 44, flexDirection: 'row', alignItems: 'center', width: '28%' },
    title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700' },
    right: { width: '28%', alignItems: 'flex-end' },
    content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 24, gap: 10 },
    identity: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
    diamond: {
      width: 32,
      height: 32,
      borderRadius: 7,
      transform: [{ rotate: '45deg' }],
      marginHorizontal: 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accentSoft,
      borderColor: colors.accent,
      borderWidth: 1,
    },
    jersey: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.accent,
      transform: [{ rotate: '-45deg' }],
    },
    name: { flex: 1, gap: 3 },
    sample: { alignItems: 'flex-end', gap: 3 },
    caption: { fontSize: 12, color: colors.textMuted, fontWeight: '500' },
    count: { fontSize: 14, fontWeight: '700' },
    line: { flexDirection: 'row' },
    index: {
      minHeight: 44,
      alignItems: 'center',
      flexDirection: 'row',
      marginHorizontal: 12,
      gap: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    description: { fontSize: 14 },
    accent: { fontSize: 14, fontWeight: '700', color: colors.accent },
    tabs: {
      flexDirection: 'row',
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    filters: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceElevated,
      borderRadius: 10,
      paddingHorizontal: 3,
      paddingVertical: 3,
    },
    tab: {
      flex: 1,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 4,
    },
    mode: { borderBottomWidth: 3, borderBottomColor: 'transparent' },
    tabText: { fontSize: 12, fontWeight: '600', color: colors.textMuted, flexShrink: 1 },
    modeText: { fontSize: 14 },
    current: { borderBottomColor: colors.accent },
    pill: { backgroundColor: colors.surface, borderRadius: 8 },
    bold: { fontWeight: '700', color: colors.text },
    choice: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 8,
      borderBottomColor: colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    loading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    message: { padding: 16 },
  })
