import { useEffect, useState } from 'react'
import { useAuth } from '../auth/auth-context'
import { teamsAPI } from '../services/api'
import { activeFavoriteTeamId } from '../theme/favorite-team-accent'

export function useFavoriteTeamColor() {
  const teamId = activeFavoriteTeamId(useAuth())
  const listedColor = teamsAPI.secondaryColorFor(teamId)
  const [lookup, setLookup] = useState(null)

  useEffect(() => {
    if (!teamId || listedColor !== undefined) return
    const controller = new AbortController()
    teamsAPI.getById(teamId, controller.signal).then(
      ({ data }) => {
        if (!controller.signal.aborted)
          setLookup({ teamId, secondaryColor: data?.secondaryColor ?? null })
      },
      () => {
        if (!controller.signal.aborted) setLookup({ teamId, secondaryColor: null })
      },
    )
    return () => controller.abort()
  }, [teamId, listedColor])

  const resolved = listedColor !== undefined || lookup?.teamId === teamId
  return {
    secondaryColor: listedColor ?? (lookup?.teamId === teamId ? lookup.secondaryColor : null),
    awaitingTeamColor: Boolean(teamId) && !resolved,
  }
}
