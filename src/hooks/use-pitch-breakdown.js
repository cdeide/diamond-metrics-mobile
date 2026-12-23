import { useEffect, useState } from 'react'
import { battingStatsAPI } from '../services/api'
import { pitchBreakdown } from '../services/player-offense'

export default function usePitchBreakdown(playerId, season) {
  const [rows, setRows] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setRows(null)
    setFailed(false)
    battingStatsAPI
      .pitches(playerId, season, controller.signal)
      .then(({ data }) => {
        if (!controller.signal.aborted) setRows(pitchBreakdown(data))
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.response?.status === 404) setRows([])
        else setFailed(true)
      })
    return () => controller.abort()
  }, [playerId, season, attempt])
  return { rows, failed, retry: () => setAttempt((value) => value + 1) }
}
