import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, View, ScrollView } from 'react-native'
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'
import { AppText, Surface } from '../themed'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { offenseLine, scoutingCards } from '../../services/player-offense'
import usePitchBreakdown from '../../hooks/use-pitch-breakdown'
import LeagueComparison from './league-comparison'
import { SnapshotCredit } from './season-stats'
import { ReferenceCredit } from './source-link'

function TableRow({ values }) {
  const styles = useThemedStyles(createStyles)
  return (
    <View style={styles.tableRow}>
      {values.map(([label, value]) => (
        <View
          key={label}
          accessible
          accessibilityLabel={`${label}, ${value ?? 'Unavailable'}`}
          style={[styles.cell, values.length === 6 && styles.compactCell]}
        >
          <AppText style={styles.caption}>{label}</AppText>
          <AppText style={styles.value}>{value ?? '—'}</AppText>
        </View>
      ))}
    </View>
  )
}

function PitchTable({ playerId, season }) {
  const styles = useThemedStyles(createStyles)
  const { rows, failed, retry } = usePitchBreakdown(playerId, season)
  if (failed)
    return (
      <Pressable accessibilityRole="button" style={styles.action} onPress={retry}>
        <AppText variant="error">Pitch data unavailable. Retry</AppText>
      </Pressable>
    )
  if (!rows) return <ActivityIndicator accessibilityLabel="Loading pitch types" />
  if (!rows.length) return null
  return (
    <Surface style={styles.block}>
      <AppText variant="title">By pitch type</AppText>
      <View style={styles.pitchRow}>
        {['Pitch', 'Seen', 'In play', 'H', 'HR'].map((label) => (
          <AppText
            key={label}
            style={[styles.pitchCell, styles.caption, label === 'Pitch' && styles.pitchName]}
          >
            {label}
          </AppText>
        ))}
      </View>
      {rows.map((row) => (
        <View key={row.type} style={styles.pitchRow}>
          <AppText style={[styles.pitchCell, styles.pitchName]}>{row.type}</AppText>
          <AppText style={styles.pitchCell}>{row.seen}</AppText>
          <AppText style={styles.pitchCell}>{row.inPlay}</AppText>
          <AppText style={styles.pitchCell}>{row.hits}</AppText>
          <AppText style={styles.pitchCell}>{row.homers}</AppText>
        </View>
      ))}
      <AppText style={styles.caption}>
        MLB · Hits count on the pitch that ended the plate appearance.
      </AppText>
    </Surface>
  )
}

function Credits({ profile, showIndex }) {
  const styles = useThemedStyles(createStyles)
  return (
    <View>
      {profile.snapshot?.snapshot_date && (
        <AppText style={styles.caption}>
          MLB &amp; Baseball Savant · Snapshot {profile.snapshot.snapshot_date}
        </AppText>
      )}
      {profile.batting &&
        (!profile.snapshot?.snapshot_date ||
          profile.batting.imported_at ||
          profile.batting.source !== 'mlb') && <SnapshotCredit stats={profile.batting} />}
      {showIndex && <ReferenceCredit label="OPS+" source={profile.batting?.adjusted_stat_source} />}
    </View>
  )
}

export function OffenseDetail({ profile, card }) {
  const styles = useThemedStyles(createStyles)
  return (
    <ScrollView contentContainerStyle={styles.detail}>
      <View>
        <AppText variant="heading" accessibilityRole="header">
          {card.title}
        </AppText>
        <AppText style={styles.caption}>
          {profile.player.first_name} {profile.player.last_name} · Regular season
        </AppText>
      </View>
      {card.rows.map((group) => (
        <Surface key={group.label} style={styles.block}>
          <AppText accessibilityRole="header" variant="title">
            {group.label}
          </AppText>
          <TableRow values={group.values} />
          {group.credit && <ReferenceCredit {...group.credit} />}
        </Surface>
      ))}
      {card.id === 'discipline' && (
        <PitchTable playerId={profile.player.id} season={profile.season} />
      )}
      <Credits profile={profile} showIndex={card.id === 'basic'} />
    </ScrollView>
  )
}

function ScoutingCards({ cards, onOpen }) {
  const styles = useThemedStyles(createStyles)
  const { theme } = useAppTheme()
  const [preview, setPreview] = useState(null)
  const pending = useRef(null)
  useEffect(() => () => clearTimeout(pending.current?.timer), [])

  function press(card) {
    const previous = pending.current
    clearTimeout(previous?.timer)
    if (previous?.id === card.id) {
      pending.current = null
      onOpen(card)
      return
    }
    // Keep targets still until we know whether the user is opening the full page.
    const timer = setTimeout(() => {
      pending.current = null
      setPreview((current) => (current === card.id ? null : card.id))
    }, 300)
    pending.current = { id: card.id, timer }
  }

  return (
    <View style={styles.cards}>
      {cards.map((card) => {
        const open = preview === card.id
        const CardIcon = card.id === 'running' ? MaterialCommunityIcons : Ionicons
        return (
          <Surface key={card.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={card.title}
              accessibilityState={{ expanded: open }}
              onPress={() => press(card)}
              style={({ pressed }) => [styles.cardButton, pressed && styles.pressed]}
            >
              <View style={styles.icon}>
                <CardIcon name={card.icon} size={19} color={theme.colors.accent} />
              </View>
              <AppText style={styles.cardTitle}>{card.title}</AppText>
              <Ionicons
                name={open ? 'chevron-up' : 'chevron-down'}
                size={17}
                color={theme.colors.textMuted}
              />
            </Pressable>
            {open && (
              <View style={styles.preview}>
                <TableRow values={card.rows[0].values} />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onOpen(card)}
                  style={styles.action}
                >
                  <AppText color={theme.colors.accent} style={styles.link}>
                    Full breakdown
                  </AppText>
                  <Ionicons name="chevron-forward" size={15} color={theme.colors.accent} />
                </Pressable>
              </View>
            )}
          </Surface>
        )
      })}
    </View>
  )
}

export default function Offense({ profile, onOpen }) {
  const styles = useThemedStyles(createStyles)
  const stats = offenseLine(profile)
  return (
    <>
      <LeagueComparison mode="batting" stats={stats} />
      <View style={styles.heading}>
        <AppText accessibilityRole="header" variant="title">
          Offensive stats
        </AppText>
        {stats.games != null && <AppText style={styles.caption}>{stats.games} games</AppText>}
      </View>
      <ScoutingCards cards={scoutingCards(profile)} onOpen={onOpen} />
      <Credits profile={profile} showIndex />
    </>
  )
}

const createStyles = ({ colors }) =>
  StyleSheet.create({
    cards: { gap: 12 },
    heading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    cardButton: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 65,
      gap: 12,
      paddingHorizontal: 10,
      paddingVertical: 7,
    },
    pressed: { opacity: 0.65 },
    icon: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accentSoft,
      borderRadius: 9,
    },
    cardTitle: { fontWeight: '700', fontSize: 15, flex: 1 },
    preview: { paddingHorizontal: 12 },
    action: { flexDirection: 'row', gap: 5, alignItems: 'center', minHeight: 44 },
    link: { fontWeight: '600', fontSize: 14 },
    tableRow: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
    cell: { flexGrow: 1, flexBasis: 48, alignItems: 'center', gap: 5 },
    compactCell: { flexBasis: 38 },
    caption: { fontSize: 12, color: colors.textMuted, lineHeight: 17 },
    value: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
    detail: { gap: 12, paddingVertical: 16 },
    block: { padding: 14, gap: 12 },
    pitchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      paddingBottom: 6,
    },
    pitchCell: { flex: 1, fontSize: 13, fontVariant: ['tabular-nums'], textAlign: 'right' },
    pitchName: { flex: 2, textAlign: 'left' },
  })
