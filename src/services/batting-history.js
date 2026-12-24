import { MLB_TEAM_COLORS } from '../constants/team-colors.js'
import { basicValues } from './player-offense.js'
import { difference } from './batting-metrics.js'

const teams = new Map(Object.entries(MLB_TEAM_COLORS).map(([name, team]) => [team.mlbId, name]))

function seasonRow(batting, snapshot) {
  const ids = batting?.mlb_season_team_ids ?? snapshot?.stats?.mlb_season_team_ids ?? []
  return {
    team: ids.length > 1 ? ids.length + ' Tms' : teams.get(ids[0]),
    stats: basicValues({ batting, snapshot }),
    batting,
    date: batting?.snapshot_date ?? snapshot?.snapshot_date,
  }
}

// Retain the opening season while history loads, and if only the snapshot succeeded.
export function battingHistory(profile, history) {
  const byYear = new Map(history.map((line) => [line.season, line]))
  const opening = profile.season
  if (!byYear.has(opening)) byYear.set(opening, profile.batting)
  return Array.from(byYear, ([year, line]) => {
    const snapshot = year === opening ? profile.snapshot : null
    return { ...seasonRow(line, snapshot), year }
  }).sort((a, b) => b.year - a.year)
}

const sumKeys = [
  'G',
  'PA',
  'AB',
  'R',
  'H',
  '1B',
  '2B',
  '3B',
  'HR',
  'RBI',
  'SB',
  'CS',
  'BB',
  'IBB',
  'SO',
  'HBP',
  'SF',
  'SH',
  'GIDP',
  'XBH',
  'TB',
  'wRC',
  'wRAA',
  'MLB WAR',
  'bWAR',
  'WAA',
]

// A partial sum or an average of yearly averages would misstate a player's record.
export function combinedStats(rows) {
  if (rows.length < 2) return null
  const totals = {}
  for (const key of sumKeys) {
    const values = rows.map((row) => row.stats[key])
    totals[key] = values.every(Number.isFinite) ? values.reduce((a, b) => a + b, 0) : null
  }
  const { AB, H, TB, HR, SO, BB, HBP, SF } = totals
  if (AB > 0 && H != null) totals.AVG = H / AB
  if (AB > 0 && TB != null) totals.SLG = TB / AB
  if (AB > 0 && TB != null && H != null) totals.ISO = (TB - H) / AB
  if (SO > 0 && BB != null) totals['BB/SO'] = BB / SO
  if ([H, AB, BB, HBP, SF].every(Number.isFinite) && AB + BB + HBP + SF > 0) {
    totals.OBP = (H + BB + HBP) / (AB + BB + HBP + SF)
    if (totals.SLG != null) totals.OPS = totals.OBP + totals.SLG
  }
  if ([H, AB, SO, HR, SF].every(Number.isFinite) && AB - SO - HR + SF > 0)
    totals.BABIP = (H - HR) / (AB - SO - HR + SF)
  return totals
}

export function comparisonSeason(rows, current, preferred) {
  const others = rows.filter((row) => row.year !== current)
  return (
    others.find((row) => row.year === preferred) ??
    others.find((row) => row.year < current) ??
    others.at(-1)
  )
}

export function comparisonNote(group, current, other) {
  const key = { Key: 'OPS', Line: 'OPS', Totals: 'HR', Power: 'XBH', Plate: 'BB', Value: 'wRC+' }[
    group
  ]
  const delta = difference(key, current.stats[key], other.stats[key])
  if (delta == null) return null
  const stat = key === 'OPS' ? Math.round(delta * 1000) : delta
  const label = {
    OPS: 'OPS points',
    HR: 'home runs',
    XBH: 'extra-base hits',
    BB: 'walks',
    'wRC+': 'wRC+ points',
  }[key]
  if (!stat) return key + ' was unchanged from ' + other.year + '.'
  const amount = Math.abs(stat)
  const units = amount === 1 ? label.slice(0, -1) : label
  const direction = stat > 0 ? 'more' : 'fewer'
  return `${current.year} · ${amount} ${direction} ${units} than ${other.year}.`
}
