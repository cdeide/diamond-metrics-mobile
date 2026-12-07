import { playersAPI, teamsAPI, battingStatsAPI, pitchingStatsAPI, fieldingStatsAPI } from './api.js'

function responseData(result) {
  return result.status === 'fulfilled' ? result.value.data : null
}

function requestFailed(result) {
  return result.status === 'rejected' && result.reason.response?.status !== 404
}

export async function fetchPlayerProfile(playerId) {
  const { data: player } = await playersAPI.getById(playerId)
  const [teamResult, battingResult, pitchingResult, fieldingResult] = await Promise.allSettled([
    teamsAPI.getById(player.team_id),
    battingStatsAPI.getByPlayer(player.id),
    pitchingStatsAPI.getByPlayer(player.id),
    fieldingStatsAPI.getByPlayer(player.id),
  ])

  const fielding = responseData(fieldingResult) ?? []
  // A traded player's UZR can include multiple stints at the same position.
  const otherTeamIds = [...new Set(fielding.map((split) => split.team_id))].filter(
    (id) => id && id !== player.team_id,
  )
  const otherTeams = await Promise.allSettled(otherTeamIds.map((id) => teamsAPI.getById(id)))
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
    batting: responseData(battingResult),
    pitching: responseData(pitchingResult),
    failed: {
      team: requestFailed(teamResult) || otherTeams.some(requestFailed),
      fielding: requestFailed(fieldingResult),
      batting: requestFailed(battingResult),
      pitching: requestFailed(pitchingResult),
    },
  }
}

export function preferredStatMode({ player, batting, pitching, fielding = [] }) {
  const hasPitchingPosition = /^(P|SP|RP|CP)$/i.test(player.position)
  if (pitching && (!batting || hasPitchingPosition)) return 'pitching'
  if (batting) return 'batting'
  if (fielding.length) return 'fielding'
  return hasPitchingPosition ? 'pitching' : 'batting'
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
