import { useEffect, useState } from 'react'
import { playersAPI } from '../services/api'

export function usePlayerPicker(teamId, input) {
  const query = input.trim()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  const key = JSON.stringify([teamId, query, attempt])
  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      try {
        const request = query
          ? playersAPI.searchByName(query, controller.signal)
          : playersAPI.recommendations(teamId, controller.signal)
        const { data } = await request
        if (!controller.signal.aborted) setResult({ key, data })
      } catch {
        if (!controller.signal.aborted)
          setResult({
            key,
            error: query ? 'Unable to search players.' : 'Unable to load suggested players.',
          })
      }
    }
    const timer = setTimeout(load, query ? 200 : 0)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, teamId, query])
  return {
    result: result?.key === key ? result : null,
    searching: Boolean(query),
    retry: () => setAttempt((n) => n + 1),
  }
}
