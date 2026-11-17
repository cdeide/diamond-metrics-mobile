import React, { createContext, useContext, useEffect, useState } from 'react'
import { authSession } from '../services/auth-platform'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState(authSession.getState())
  useEffect(() => {
    const unsubscribe = authSession.subscribe(setState)
    authSession.restore()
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
