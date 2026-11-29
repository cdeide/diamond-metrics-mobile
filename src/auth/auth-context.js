import React, { createContext, useContext, useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { authSession } from '../services/auth-platform'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState(authSession.getState())
  useEffect(() => {
    const unsubscribe = authSession.subscribe(setState)
    // Replay signup on each native development launch while iterating on onboarding.
    authSession.restore({ replayOnboarding: __DEV__ && Platform.OS !== 'web' })
    return unsubscribe
  }, [])
  return (
    <AuthContext.Provider value={{ ...state, session: authSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
