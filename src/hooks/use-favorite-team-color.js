import { useEffect, useState } from 'react'
import { useAuth } from '../auth/auth-context'
import { teamsAPI } from '../services/api'
import { activeFavoriteTeamId } from '../theme/favorite-team-accent'

export function useFavoriteTeamColor() {
  const teamId = activeFavoriteTeamId(useAuth())
  const [team, setTeam] = useState(null)

  useEffect(() => {
    if (!teamId) return
    const controller = new AbortController()
    teamsAPI.getById(teamId, controller.signal).then(
      ({ data }) => {
        if (!controller.signal.aborted) setTeam(data)
      },
      () => {
        if (!controller.signal.aborted) setTeam(null)
      },
    )
    return () => controller.abort()
  }, [teamId])

  return team?.id === teamId ? team.secondaryColor : null
}
