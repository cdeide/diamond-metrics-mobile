import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Card, Screen, Surface } from '../components/themed'
import EntityImage from '../components/entity-image'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'
import { teamsAPI } from '../services/api'
import { formatStat } from '../services/player-stats'

const isPitcher = player => /^(P|SP|RP|CP|TWP)$/i.test(player.position) || !!player.pitching_stats
const isHitter = player => !/^(P|SP|RP|CP)$/i.test(player.position) || !!player.batting_stats
const filters = ['All', 'Hitters', 'Pitchers']
const spotlightMetrics = [
  ['HOME RUNS', 'home_runs', 'batting_stats'], ['OPS', 'ops', 'batting_stats', 3],
  ['STRIKEOUTS', 'strikeouts', 'pitching_stats'], ['ERA', 'era', 'pitching_stats', 2, true],
]

export default function TeamDetailScreen({ route, navigation }) {
  const { theme } = useAppTheme()
  const s = useThemedStyles(createStyles)
  const { width } = useWindowDimensions()
  const [team, setTeam] = useState(null)
  const [roster, setRoster] = useState(null)
  const [error, setError] = useState('')
  const [rosterError, setRosterError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  useEffect(() => {
    let active = true
    setTeam(null); setRoster(null); setError(''); setRosterError(false)
    setQuery(''); setFilter('All')
    Promise.allSettled([teamsAPI.getById(route.params.teamId), teamsAPI.getRoster(route.params.teamId)]).then(([detail, players]) => {
      if (!active) return
      if (detail.status === 'rejected') {
        setError(detail.reason.response?.status === 404 ? 'Team not found.' : 'Unable to load this team. Please try again.')
        return
      }
      setTeam(detail.value.data)
      if (players.status === 'fulfilled') setRoster(players.value.data)
      else setRosterError(true)
    })
    return () => { active = false }
  }, [route.params.teamId, attempt])
  const retry = () => setAttempt(value => value + 1)
  const retryButton = <Pressable accessibilityRole="button" onPress={retry} style={s.retry}><AppText color={theme.colors.accent}>Try again</AppText></Pressable>
  if (!team) return <Screen style={s.feedback}>{error ? <><AppText variant="error">{error}</AppText>{retryButton}</> : <><ActivityIndicator color={theme.colors.accent} size="large" /><AppText variant="muted">Opening the clubhouse…</AppText></>}</Screen>
  const fullName = `${team.city} ${team.name}`
  const players = roster || []
  const statsSeason = players.map(p => p.batting_stats?.season || p.pitching_stats?.season).find(Boolean)
  const hitters = players.filter(isHitter)
  const pitchers = players.filter(isPitcher)
  const term = query.trim().toLowerCase()
  const visible = players.filter(player => (filter === 'All' || (filter === 'Hitters' ? isHitter(player) : isPitcher(player))) && `${player.first_name} ${player.last_name} ${player.position} ${player.jersey_number ?? ''}`.toLowerCase().includes(term))
  const openPlayer = player => navigation.push('PlayerDetail', { playerId: player.id })
  const leader = (key, statsKey, ascending = false) => players.filter(p => p[statsKey]?.[key] != null && p[statsKey].games_played > 0).sort((a, b) => (ascending ? 1 : -1) * (a[statsKey][key] - b[statsKey][key]) || a.last_name.localeCompare(b.last_name))[0]

  return <Screen><ScrollView contentContainerStyle={s.scroll}><View style={s.content}>
    <View style={s.eyebrow}><AppText variant="label" color={theme.colors.accent}>DIAMOND METRICS / CLUBHOUSE</AppText><AppText variant="caption" color={theme.colors.textMuted}>TEAM DOSSIER</AppText></View>
    <Surface style={[s.hero, width < 500 && s.compactHero]}>
      <View style={s.logoCard}><EntityImage uri={team.logo_url} label={`${fullName} logo`} size={width < 500 ? 100 : 168} team /><View style={s.cardLabel}><AppText variant="label" color={theme.colors.accent}>{team.abbreviation}</AppText><Ionicons name="diamond-outline" color={theme.colors.accent} size={16} /></View></View>
      <View style={s.identity}><AppText style={s.city}>{team.city}</AppText><AppText accessibilityRole="header" style={[s.name, width < 500 && { fontSize: 28 }]}>{team.name}</AppText><View style={s.badges}><View style={s.badge}><AppText variant="label" color={theme.colors.accent}>{team.league.toUpperCase()} LEAGUE</AppText></View><View style={s.badge}><AppText variant="label" color={theme.colors.accent}>{team.division.toUpperCase()} DIVISION</AppText></View></View><AppText variant="muted" style={s.heroCaption}>The identity. The talent. The numbers.</AppText></View>
    </Surface>
    <View style={s.summary}>{[['PLAYERS', roster?.length], ['HITTERS', roster ? hitters.length : null], ['PITCHERS', roster ? pitchers.length : null]].map(([label, count]) => <Surface key={label} style={s.summaryTile}><AppText variant="label" color={theme.colors.accent}>{label}</AppText><AppText style={s.summaryValue}>{count ?? '—'}</AppText><AppText variant="caption" color={theme.colors.textMuted}>In this collection</AppText></Surface>)}</View>
    <Surface style={s.note}><Ionicons name="information-circle-outline" color={theme.colors.accent} size={22} /><AppText variant="caption" style={s.noteText}>Imported membership reflects MLB's roster feed at the last refresh, including additional injured-list players. Player totals cover the regular season, including time with other teams. Two-way players can appear in both groups.</AppText></Surface>
    {rosterError ? <Surface style={s.empty}><AppText variant="error">The roster could not load.</AppText>{retryButton}</Surface> : <>
      {players.length > 0 && <><View style={s.sectionHeader}><AppText accessibilityRole="header" style={s.sectionTitle}>ROSTER SPOTLIGHT</AppText><AppText variant="caption" color={theme.colors.textMuted}>{statsSeason || 'Recorded'} leaders · No minimum qualification</AppText></View><View style={s.leaders}>{spotlightMetrics.map(([label, key, statsKey, digits, ascending]) => {
        const player = leader(key, statsKey, ascending)
        return player ? <Card key={key} accessibilityRole="button" accessibilityLabel={`View ${player.first_name} ${player.last_name}, ${label} ${formatStat(player[statsKey][key], digits)}`} onPress={() => openPlayer(player)} style={s.leader}><AppText variant="label" color={theme.colors.accent}>{label}</AppText><AppText style={s.leaderValue}>{formatStat(player[statsKey][key], digits)}</AppText><View style={s.leaderPerson}><EntityImage uri={player.photo_url} label={player.first_name + ' ' + player.last_name} size={44} /><View style={{ flex: 1 }}><AppText variant="caption">{player.first_name}</AppText><AppText style={s.playerLast}>{player.last_name}</AppText></View><Ionicons name="chevron-forward" size={16} color={theme.colors.accent} /></View></Card> : <Surface key={key} style={s.leader}><AppText variant="label" color={theme.colors.textMuted}>{label}</AppText><AppText style={s.leaderValue}>—</AppText><AppText variant="caption" color={theme.colors.textMuted}>No recorded stats</AppText></Surface>
      })}</View></>}
      <View style={s.sectionHeader}><AppText accessibilityRole="header" style={s.sectionTitle}>MEET THE ROSTER</AppText><AppText variant="caption" color={theme.colors.textMuted}>{visible.length} of {players.length} players</AppText></View>
      {players.length > 0 && <><View style={s.filters}>{filters.map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: filter === value }} onPress={() => setFilter(value)} style={[s.filter, value === filter && s.selectedFilter]}><AppText color={value === filter ? theme.colors.accent : theme.colors.textMuted} style={{ fontWeight: '700' }}>{value}</AppText></Pressable>)}</View><Surface style={s.search}><Ionicons name="search" size={18} color={theme.colors.textMuted} /><TextInput accessibilityLabel="Search this roster" placeholder="Find a name, position, or number" placeholderTextColor={theme.colors.textMuted} value={query} onChangeText={setQuery} autoCorrect={false} style={s.input} /></Surface></>}
      <View style={s.roster}>{visible.map(player => {
        const pitch = /^(P|SP|RP|CP)$/i.test(player.position) || (!player.batting_stats && player.pitching_stats)
        const stats = pitch ? player.pitching_stats : player.batting_stats
        const metrics = pitch ? [['ERA', 'era', 2], ['K', 'strikeouts'], ['WHIP', 'whip', 2]] : [['AVG', 'batting_average', 3], ['HR', 'home_runs'], ['OPS', 'ops', 3]]
        return <Card key={player.id} accessibilityRole="button" accessibilityLabel={`View ${player.first_name} ${player.last_name}`} onPress={() => openPlayer(player)} style={s.playerCard}><View style={s.playerTop}><EntityImage uri={player.photo_url} label={`${player.first_name} ${player.last_name}`} size={72} /><View style={{ flex: 1 }}><AppText variant="label" color={theme.colors.accent}>#{player.jersey_number ?? '—'} · {player.position}</AppText><AppText variant="caption" style={{ marginTop: 6 }}>{player.first_name}</AppText><AppText style={s.playerLast}>{player.last_name}</AppText></View><Ionicons name="arrow-forward" size={20} color={theme.colors.accent} /></View><View style={s.playerStats}>{metrics.map(([label, key, digits]) => <View key={key} style={{ flex: 1 }}><AppText variant="label" color={theme.colors.textMuted}>{label}</AppText><AppText style={s.miniValue}>{formatStat(stats?.[key], digits)}</AppText></View>)}</View></Card>
      })}</View>
      {visible.length === 0 && <Surface style={s.empty}><Ionicons name="baseball-outline" size={36} color={theme.colors.accent} /><AppText variant="title">{players.length ? 'No matching players' : 'The clubhouse is ready'}</AppText><AppText variant="muted">{players.length ? 'Try a different name or roster filter.' : 'No players have been added to this team yet.'}</AppText>{players.length > 0 && <Pressable accessibilityRole="button" onPress={() => { setQuery(''); setFilter('All') }} style={s.retry}><AppText color={theme.colors.accent}>Clear filters</AppText></Pressable>}</Surface>}
    </>}
  </View></ScrollView></Screen>
}

const createStyles = t => StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 }, content: { width: '100%', maxWidth: 1100, alignSelf: 'center', gap: 20 }, eyebrow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 28, padding: 24, borderTopWidth: 3, borderTopColor: t.colors.accent }, compactHero: { padding: 12, gap: 14 }, logoCard: { padding: 10, borderWidth: 1, borderColor: t.colors.accent, borderRadius: 12, backgroundColor: t.colors.accentSoft }, cardLabel: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }, identity: { flex: 1, minWidth: 0 }, city: { fontSize: 20, color: t.colors.textMuted }, name: { fontSize: 44, fontWeight: '900', textTransform: 'uppercase', letterSpacing: -1 }, badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }, badge: { padding: 8, backgroundColor: t.colors.accentSoft, borderRadius: 6 }, heroCaption: { marginTop: 16 },
  summary: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, summaryTile: { flex: 1, minWidth: 85, padding: 14, borderTopWidth: 2, borderTopColor: t.colors.accent }, summaryValue: { fontSize: 32, fontWeight: '800', marginVertical: 8, fontVariant: ['tabular-nums'] }, note: { flexDirection: 'row', gap: 12, padding: 16 }, noteText: { flex: 1, color: t.colors.textMuted, lineHeight: 20 },
  sectionHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8 }, sectionTitle: { fontSize: 14, letterSpacing: 2, fontWeight: '800' }, leaders: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, leader: { flexGrow: 1, flexBasis: 210, padding: 16 }, leaderValue: { fontSize: 36, fontWeight: '900', marginVertical: 12, fontVariant: ['tabular-nums'] }, leaderPerson: { flexDirection: 'row', alignItems: 'center', gap: 10 }, playerLast: { fontSize: 21, fontWeight: '800' },
  filters: { flexDirection: 'row', gap: 8 }, filter: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: t.colors.border }, selectedFilter: { backgroundColor: t.colors.accentSoft, borderColor: t.colors.accent }, search: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 }, input: { flex: 1, minWidth: 0, color: t.colors.text, fontSize: 16, paddingVertical: 14 }, roster: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 }, playerCard: { flexGrow: 1, flexBasis: 280, padding: 16 }, playerTop: { flexDirection: 'row', alignItems: 'center', gap: 14 }, playerStats: { flexDirection: 'row', borderTopWidth: 1, borderColor: t.colors.border, marginTop: 16, paddingTop: 14 }, miniValue: { fontSize: 23, fontWeight: '700', marginTop: 6, fontVariant: ['tabular-nums'] }, empty: { padding: 28, gap: 14, alignItems: 'center' }, feedback: { justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 }, retry: { padding: 14, backgroundColor: t.colors.accentSoft, borderRadius: 8 },
})
