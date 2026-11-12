import { useEffect, useState } from 'react'
import { teamsAPI } from '../services/api'

export function useTeams() {
  const [state, setState] = useState({ teams: [], loading: true, error: null })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setState((old) => ({ ...old, loading: true, error: null }))
    teamsAPI
      .getAll(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted)
          setState({ teams: response.data, loading: false, error: null })
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ teams: [], loading: false, error: 'Unable to load teams.' })
      })
    return () => controller.abort()
  }, [attempt])
  return { ...state, retry: () => setAttempt((value) => value + 1) }
}
