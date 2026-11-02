import { useEffect, useState } from 'react'
import { fetchPlayerProfile, preferredStatMode } from '../services/player-profile'

export default function usePlayerProfile(playerId) {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [statMode, setStatMode] = useState('batting')

  useEffect(() => {
    let active = true
    setProfile(null)
    setError('')

    async function loadProfile() {
      try {
        const nextProfile = await fetchPlayerProfile(playerId)
        if (!active) return
        setProfile(nextProfile)
        setStatMode(preferredStatMode(nextProfile))
      } catch (error) {
        if (active) {
          setError(
            error.response?.status === 404
              ? 'Player not found.'
              : 'Unable to load this player. Please try again.',
          )
        }
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [playerId, attempt])

  const retry = () => setAttempt((value) => value + 1)

  return { profile, error, retry, statMode, setStatMode }
}
