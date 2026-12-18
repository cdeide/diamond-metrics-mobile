import { useEffect, useState } from 'react'
import {
  fetchPlayerProfile,
  preferredStatMode,
  availableStatModes,
} from '../services/player-profile'

export default function usePlayerProfile(playerId) {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [statMode, setStatMode] = useState('batting')
  const [season, setSeason] = useState()
  const [activeSeason, setActiveSeason] = useState()

  useEffect(() => {
    const controller = new AbortController()
    setProfile(null)
    setError('')
    async function loadProfile() {
      try {
        const next = await fetchPlayerProfile(playerId, season, controller.signal)
        if (controller.signal.aborted) return
        if (season == null) setActiveSeason(next.season)
        setProfile(next)
        setStatMode((current) =>
          attempt && availableStatModes(next).includes(current) ? current : preferredStatMode(next),
        )
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error.response?.status === 404
              ? 'Player not found.'
              : 'Unable to load this player. Please try again.',
          )
        }
      }
    }
    loadProfile()
    return () => controller.abort()
  }, [playerId, season, attempt])

  function chooseSeason(year) {
    if (year === season) return
    setProfile(null)
    setAttempt(0)
    setSeason(year)
  }
  const retry = () => setAttempt((value) => value + 1)
  return { profile, error, retry, statMode, setStatMode, season, activeSeason, chooseSeason }
}
