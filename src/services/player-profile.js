import { referenceMetrics } from './player-stats.js'
import { playersAPI, teamsAPI, battingStatsAPI, pitchingStatsAPI, fieldingStatsAPI } from './api.js'

function responseData(result) {
  return result.status === 'fulfilled' ? result.value.data : null
}

function requestFailed(result) {
  return result.status === 'rejected' && result.reason.response?.status !== 404
}

export async function fetchPlayerProfile(playerId, season, signal) {
  const { data: player } = await playersAPI.getById(playerId, signal)
  const [teamResult, battingResult, pitchingResult, fieldingResult, snapshotResult] =
    await Promise.allSettled([
      teamsAPI.getById(player.team_id, signal),
      battingStatsAPI.getByPlayer(player.id, season, signal),
      pitchingStatsAPI.getByPlayer(player.id, season, signal),
      fieldingStatsAPI.getByPlayer(player.id, season, signal),
      battingStatsAPI.snapshot(player.id, season, signal),
    ])

  if (signal?.aborted) return null
  const fielding = (responseData(fieldingResult) ?? []).filter(hasFieldingSplit)
  const snapshot = responseData(snapshotResult)
  const batting = responseData(battingResult)
  const pitching = responseData(pitchingResult)
  // A traded player's UZR can include multiple stints at the same position.
  const otherTeamIds = [...new Set(fielding.map((split) => split.team_id))].filter(
    (id) => id && id !== player.team_id,
  )
  const otherTeams = await Promise.allSettled(
    otherTeamIds.map((id) => teamsAPI.getById(id, signal)),
  )
  const teamLabels = Object.fromEntries(
    otherTeamIds.map((id, index) => [id, responseData(otherTeams[index])?.abbreviation]),
  )
  teamLabels[player.team_id] = responseData(teamResult)?.abbreviation

  return {
    fielding: fielding.map((split) => ({
      ...split,
      team_label: split.team_id ? teamLabels[split.team_id] || 'Team unavailable' : 'All teams',
    })),
    player,
    team: responseData(teamResult),
    batting,
    pitching,
    snapshot,
    season:
      season ?? batting?.season ?? pitching?.season ?? snapshot?.season ?? fielding[0]?.season,
    failed: {
      team: requestFailed(teamResult) || otherTeams.some(requestFailed),
      fielding: requestFailed(fieldingResult),
      snapshot: requestFailed(snapshotResult),
      batting: requestFailed(battingResult),
      pitching: requestFailed(pitchingResult),
    },
  }
}

export const roleLabels = { batting: 'Offense', pitching: 'Pitching', fielding: 'Defense' }

function hasFieldingSplit(split) {
  return split.uzr != null && /^(C|1B|2B|3B|SS|LF|CF|RF|OF|IF)$/i.test(split.position)
}

function hasOffense(batting, snapshot) {
  // A pinch runner can contribute without making a plate appearance.
  const season = snapshot?.stats?.mlb?.season
  if (
    snapshot?.stats?.derived?.steal_attempts > 0 ||
    [
      batting?.runs,
      batting?.stolen_bases,
      batting?.caught_stealing,
      season?.runs,
      season?.stolenBases,
      season?.caughtStealing,
    ].some((value) => value > 0)
  )
    return true

  if (season?.plateAppearances != null) return season.plateAppearances > 0
  if (season?.atBats > 0) return true
  if (!batting) return false
  return (
    [
      batting.at_bats,
      batting.walks,
      batting.hits,
      batting.strikeouts,
      batting.rbi,
      batting.home_runs,
    ].some((value) => value > 0) ||
    batting.on_base_percentage != null ||
    batting.batting_average != null ||
    batting.wrc_plus != null
  )
}

function hasPitching(pitching) {
  if (!pitching) return false
  if (pitching.games_played != null) return pitching.games_played > 0
  return pitching.innings_pitched > 0 || pitching.games_started > 0 || pitching.era != null
}

export function availableStatModes({ batting, pitching, snapshot, fielding = [] }) {
  const modes = []
  if (hasOffense(batting, snapshot)) modes.push('batting')
  if (hasPitching(pitching)) modes.push('pitching')
  // A zero fielding component by itself also appears for designated hitters.
  if (
    fielding.some(hasFieldingSplit) ||
    referenceMetrics(batting, 'defense').length ||
    Math.abs(batting?.fielding_runs) > 0
  )
    modes.push('fielding')
  return modes
}

export function preferredStatMode(profile) {
  const modes = availableStatModes(profile)
  const pitcher = /^(P|SP|RP|CP)$/i.test(profile.player.position)
  if (pitcher && modes.includes('pitching')) return 'pitching'
  return modes[0] ?? (pitcher ? 'pitching' : 'batting')
}

export function ageFromDate(value, now = new Date()) {
  if (!value) return '—'
  const birth = new Date(`${value}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return '—'
  const birthdayIsUpcoming =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())

  return now.getFullYear() - birth.getFullYear() - (birthdayIsUpcoming ? 1 : 0)
}
