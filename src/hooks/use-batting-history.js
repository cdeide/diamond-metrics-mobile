import { useEffect, useMemo, useState } from 'react'
import { battingStatsAPI } from '../services/api'
import { battingHistory, combinedStats } from '../services/batting-history'

export default function useBattingHistory(profile) {
  const [attempt, setAttempt] = useState(0)
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState('loading')
  const playerId = profile.player.id
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setStatus('loading')
    battingStatsAPI
      .history(playerId, signal)
      .then(({ data }) => {
        if (signal.aborted) return
        setHistory(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!signal.aborted) setStatus('failed')
      })
    return () => controller.abort()
  }, [playerId, attempt])
  const rows = useMemo(() => battingHistory(profile, history), [profile, history])
  const totals = useMemo(() => combinedStats(rows), [rows])
  return { rows, totals, status, retry: () => setAttempt((n) => n + 1) }
}
