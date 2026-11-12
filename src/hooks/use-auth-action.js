import { useEffect, useRef, useState } from 'react'
import { authErrorMessage } from '../services/auth-session'

export function useAuthAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const active = useRef(true)
  const running = useRef(false)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  const run = async (action, onError) => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (failure) {
      if (active.current) {
        setError(authErrorMessage(failure))
        onError?.(failure)
      }
    } finally {
      running.current = false
      if (active.current) setBusy(false)
    }
  }
  return { busy, error, setError, run }
}
