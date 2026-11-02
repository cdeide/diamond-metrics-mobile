import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Screen, Surface } from '../components/themed'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'
import { playersAPI, teamsAPI, battingStatsAPI, pitchingStatsAPI } from '../services/api'
import { statGroups, formatStat } from '../services/player-stats'
import EntityImage from '../components/entity-image'

function ageFromDate(value) {
  if (!value) return '—'
  const birth = new Date(`${value}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return '—'
  const now = new Date()
  return now.getFullYear() - birth.getFullYear() - (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate()) ? 1 : 0)
}

export default function PlayerDetailScreen({ route, navigation }) {
  const { theme } = useAppTheme()
  const s = useThemedStyles(createStyles)
  const { width } = useWindowDimensions()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [mode, setMode] = useState('batting')
  const [photoFailed, setPhotoFailed] = useState(false)
  const [explanation, setExplanation] = useState('Select any metric to see its meaning.')
  useEffect(() => {
    let active = true
    setData(null); setError(''); setPhotoFailed(false)
    async function load() {
      try {
        const { data: player } = await playersAPI.getById(route.params.playerId)
        const results = await Promise.allSettled([teamsAPI.getById(player.team_id), battingStatsAPI.getByPlayer(player.id), pitchingStatsAPI.getByPlayer(player.id)])
        if (!active) return
        const [team, bat, pitch] = results.map(r => r.status === 'fulfilled' ? r.value.data : null)
        const failed = results.map(r => r.status === 'rejected' && r.reason.response?.status !== 404)
        setData({ player, team, batting: bat, pitching: pitch, failed })
        setMode(pitch && (!bat || /^(P|SP|RP|CP)$/i.test(player.position)) ? 'pitching' : 'batting')
      } catch (e) {
        if (active) setError(e.response?.status === 404 ? 'Player not found.' : 'Unable to load this player. Please try again.')
      }
    }
    load()
    return () => { active = false }
  }, [route.params.playerId, attempt])
  const retry = () => setAttempt(value => value + 1)
  if (!data) return <Screen style={s.feedback}>{error ? <><AppText variant="error">{error}</AppText><Pressable accessibilityRole="button" onPress={retry} style={s.button}><AppText>Try again</AppText></Pressable></> : <><ActivityIndicator color={theme.colors.accent} size="large" /><AppText variant="muted">Loading player profile…</AppText></>}</Screen>
  const { player, team } = data
  const stats = data[mode]
  const groups = statGroups[mode]
  const teamName = team ? `${team.city} ${team.name}` : 'Team profile'
  const renderMetric = (entry, featured = false) => <Pressable key={entry[0]} accessibilityRole="button" accessibilityLabel={`${entry[1]}: ${formatStat(stats?.[entry[0]], entry[3])}. ${entry[2]}`} onPress={() => setExplanation(`${entry[1]} — ${entry[2]}`)} style={({ pressed }) => [s.metric, featured && s.featured, pressed && { opacity: 0.7 }]}><AppText variant="label" color={featured ? theme.colors.accent : theme.colors.textMuted}>{entry[1]}</AppText><AppText style={[s.value, featured && s.featuredValue]}>{formatStat(stats?.[entry[0]], entry[3])}</AppText>{!featured && <AppText variant="caption" style={s.metricDescription}>{entry[2]}</AppText>}</Pressable>
  return <Screen><ScrollView contentContainerStyle={s.scroll}><View style={s.content}>
    <View style={s.eyebrow}><AppText variant="label" color={theme.colors.accent}>DIAMOND METRICS / SCOUTING REPORT</AppText><AppText variant="caption" color={theme.colors.textMuted}>Recorded stats</AppText></View>
    <Surface style={[s.hero, width < 500 && s.heroSmall]}>
      <View style={[s.portrait, width < 500 && s.portraitSmall]}>
        <AppText style={s.watermark}>{player.jersey_number ?? 'DM'}</AppText>
        {player.photo_url && !photoFailed ? <Image accessibilityLabel={`${player.first_name} ${player.last_name}`} source={{ uri: player.photo_url }} onError={() => setPhotoFailed(true)} style={s.photo} resizeMode="cover" /> : <View style={s.silhouette}><Ionicons name="person" size={width < 500 ? 76 : 124} color="#AAA2CC" /><AppText color="#DDD6FE" variant="label">PLAYER CARD</AppText></View>}
        <View style={s.cardFooter}><AppText color="#FFFFFF" variant="label">{team?.abbreviation || 'DM'} / {player.position}</AppText><Ionicons name="diamond-outline" size={16} color="#DDD6FE" /></View>
      </View>
      <View style={s.identity}>
        <AppText style={s.firstName}>{player.first_name}</AppText><AppText accessibilityRole="header" style={[s.lastName, width < 500 && { fontSize: 28 }]}>{player.last_name}</AppText>
        <AppText color={theme.colors.accent} style={s.position}>#{player.jersey_number ?? '—'} · {player.position}</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel={`View ${teamName}`} onPress={() => navigation.navigate('Players', { teamId: player.team_id, teamName, logoUrl: team?.logo_url })} style={s.teamLink}><EntityImage uri={team?.logo_url} label={`${teamName} logo`} size={32} team /><AppText style={s.teamText}>{teamName}</AppText><Ionicons name="chevron-forward" size={16} color={theme.colors.accent} /></Pressable>
        {player.is_current_roster === false && <AppText variant="caption" color={theme.colors.textMuted}>Last known team · Not on a current 40-man roster</AppText>}
        <View style={s.bio}>{[['HEIGHT', player.height_inches ? `${Math.floor(player.height_inches / 12)}′ ${player.height_inches % 12}″` : '—'], ['WEIGHT', player.weight_lbs ? `${player.weight_lbs} lb` : '—'], ['AGE', ageFromDate(player.birth_date)], ['BATS / THROWS', `${player.bats || '—'} / ${player.throws || '—'}`]].map(([label, value]) => <View key={label} style={s.bioItem}><AppText variant="label" color={theme.colors.textMuted}>{label}</AppText><AppText style={s.bioValue}>{value}</AppText></View>)}</View>
      </View>
    </Surface>
    {data.failed.some(Boolean) && <Pressable accessibilityRole="button" onPress={retry} style={s.button}><AppText variant="error">Some data could not load. Tap to retry.</AppText></Pressable>}
    <View style={s.tabs}>{['batting', 'pitching'].map(value => <Pressable key={value} accessibilityRole="tab" accessibilityState={{ selected: mode === value }} onPress={() => { setMode(value); setExplanation('Select any metric to see its meaning.') }} style={[s.tab, mode === value && s.activeTab]}><AppText color={mode === value ? theme.colors.accent : theme.colors.textMuted} style={s.tabText}>{value.toUpperCase()}</AppText></Pressable>)}</View>
    {stats ? <>
      <View style={s.grid}>{groups.featured.map(entry => renderMetric(entry, true))}</View>
      <Surface style={s.insight}><Ionicons name="analytics-outline" size={22} color={theme.colors.accent} /><View style={{ flex: 1 }}><AppText variant="label" color={theme.colors.accent}>THE SCOUTING DESK</AppText><AppText accessibilityLiveRegion="polite" style={s.insightText}>{explanation}</AppText><AppText variant="caption" color={theme.colors.textMuted}>{stats.season ? `${stats.season} regular-season totals` : 'Season information unavailable'}{stats.imported_at ? ` · Updated ${new Date(stats.imported_at).toLocaleString()}` : ''}</AppText></View></Surface>
      <AppText accessibilityRole="header" style={s.sectionTitle}>BY THE NUMBERS</AppText><View style={s.grid}>{groups.standard.map(entry => renderMetric(entry))}</View>
      <AppText accessibilityRole="header" style={s.sectionTitle}>BEYOND THE BOX SCORE</AppText><View style={s.grid}>{groups.advanced.map(entry => renderMetric(entry))}</View>
    </> : <Surface style={s.empty}><Ionicons name="baseball-outline" size={36} color={theme.colors.accent} /><AppText variant="title">{data.failed[mode === 'batting' ? 1 : 2] ? `Unable to load ${mode} stats` : `No ${mode} stats recorded`}</AppText><AppText variant="muted">{data.failed[mode === 'batting' ? 1 : 2] ? 'Use the retry button above to try again.' : 'Stats will appear here when available.'}</AppText></Surface>}
  </View></ScrollView></Screen>
}

const createStyles = t => StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 }, content: { maxWidth: 1100, width: '100%', alignSelf: 'center', gap: 20 }, eyebrow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  hero: { padding: 24, flexDirection: 'row', gap: 28, overflow: 'hidden', borderTopWidth: 3, borderTopColor: t.colors.accent }, heroSmall: { padding: 12, gap: 14 },
  portrait: { width: 210, height: 280, backgroundColor: '#24163D', borderWidth: 2, borderColor: '#A78BFA', borderRadius: 12, overflow: 'hidden' }, portraitSmall: { width: 112, height: 168 }, watermark: { position: 'absolute', top: 0, right: -8, fontSize: 100, fontWeight: '900', color: '#493265' }, photo: { width: '100%', height: '100%' }, silhouette: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }, cardFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#372052', padding: 10, flexDirection: 'row', justifyContent: 'space-between' },
  identity: { flex: 1, minWidth: 0, justifyContent: 'center' }, firstName: { fontSize: 19, color: t.colors.textMuted }, lastName: { fontSize: 48, fontWeight: '900', textTransform: 'uppercase', letterSpacing: -1 }, position: { marginTop: 8, fontWeight: '800', fontSize: 18 }, teamLink: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 12, minHeight: 44 }, teamText: { flexShrink: 1, fontWeight: '600', textDecorationLine: 'underline' }, bio: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 }, bioItem: { minWidth: 65 }, bioValue: { marginTop: 5, fontWeight: '600' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderColor: t.colors.border, gap: 24 }, tab: { paddingVertical: 14, borderBottomWidth: 3, borderColor: 'transparent' }, activeTab: { borderColor: t.colors.accent }, tabText: { fontWeight: '800', letterSpacing: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, metric: { flexGrow: 1, flexBasis: 140, padding: 16, borderRadius: 10, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border }, featured: { flexBasis: 110, borderTopWidth: 3, borderTopColor: t.colors.accent, backgroundColor: t.colors.accentSoft }, value: { fontSize: 26, fontWeight: '800', marginTop: 8, fontVariant: ['tabular-nums'] }, featuredValue: { fontSize: 32 }, metricDescription: { marginTop: 4, color: t.colors.textMuted }, insight: { padding: 20, flexDirection: 'row', gap: 14 }, insightText: { marginVertical: 8 }, sectionTitle: { fontSize: 14, fontWeight: '800', letterSpacing: 2, marginTop: 10 }, empty: { padding: 30, gap: 14, alignItems: 'center' }, feedback: { justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 }, button: { padding: 16, backgroundColor: t.colors.accentSoft, borderRadius: 10 },
})
