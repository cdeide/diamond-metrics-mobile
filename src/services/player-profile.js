import { playersAPI, teamsAPI, battingStatsAPI, pitchingStatsAPI } from './api.js'

function responseData(result) {
  return result.status === 'fulfilled' ? result.value.data : null
}

function requestFailed(result) {
  return result.status === 'rejected' && result.reason.response?.status !== 404
}

export async function fetchPlayerProfile(playerId) {
  const { data: player } = await playersAPI.getById(playerId)
  const [teamResult, battingResult, pitchingResult] = await Promise.allSettled([
    teamsAPI.getById(player.team_id),
    battingStatsAPI.getByPlayer(player.id),
    pitchingStatsAPI.getByPlayer(player.id),
  ])

  return {
    player,
    team: responseData(teamResult),
    batting: responseData(battingResult),
    pitching: responseData(pitchingResult),
    failed: {
      team: requestFailed(teamResult),
      batting: requestFailed(battingResult),
      pitching: requestFailed(pitchingResult),
    },
  }
}

export function preferredStatMode({ player, batting, pitching }) {
  const hasPitchingPosition = /^(P|SP|RP|CP)$/i.test(player.position)
  return pitching && (!batting || hasPitchingPosition) ? 'pitching' : 'batting'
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
