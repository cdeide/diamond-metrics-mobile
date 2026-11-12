import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import api from './api'
import { createAuthSession } from './auth-session'

const STORAGE_KEY = '@diamond-metrics/auth-preferences-v1'
const TOKEN_KEY = 'diamond-metrics-refresh-v1'
const web = Platform.OS === 'web'
const prefix = web ? '/auth/browser' : '/auth'
const options = {
  timeout: 15000,
  withCredentials: web,
  headers: web ? { 'X-Diamond-CSRF': '1' } : {},
}
let localQueue = Promise.resolve()

const coordinate = (action) => {
  if (web) {
    if (!globalThis.navigator?.locks)
      return Promise.reject(
        new Error(
          'Persistent browser sign-in needs HTTPS or localhost and a browser with Web Locks support.',
        ),
      )
    return navigator.locks.request('diamond-metrics-auth', action)
  }
  const next = localQueue.catch(() => {}).then(action)
  localQueue = next
  return next
}

const channel =
  web && typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('diamond-metrics-auth')
    : null

export const authSession = createAuthSession({
  coordinate,
  broadcast: (mode) => channel?.postMessage(mode),
  storage: {
    read: async () => {
      const value = await AsyncStorage.getItem(STORAGE_KEY)
      if (!value) return null
      try {
        return JSON.parse(value)
      } catch {
        return null
      }
    },
    write: (value) => AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(value)),
  },
  credentials: {
    read: async () => (web ? null : SecureStore.getItemAsync(TOKEN_KEY)),
    write: (value) => SecureStore.setItemAsync(TOKEN_KEY, value),
    clear: async () => {
      if (!web) await SecureStore.deleteItemAsync(TOKEN_KEY)
    },
  },
  transport: {
    register: (body) => api.post('/auth/register', body, { timeout: 15000 }).then((r) => r.data),
    login: (identifier, password) =>
      api
        .post(
          `${prefix}/login`,
          `username=${encodeURIComponent(identifier)}&password=${encodeURIComponent(password)}`,
          {
            ...options,
            headers: { ...options.headers, 'Content-Type': 'application/x-www-form-urlencoded' },
          },
        )
        .then((r) => r.data),
    refresh: (token) =>
      api
        .post(`${prefix}/refresh`, web ? null : { refresh_token: token }, options)
        .then((r) => r.data),
    logout: (token) =>
      !web && !token
        ? Promise.resolve()
        : api.post(`${prefix}/logout`, web ? null : { refresh_token: token }, options),
    authorized: (method, url, data, token) =>
      api
        .request({
          method,
          url,
          data,
          timeout: 15000,
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((r) => r.data),
  },
})

if (channel)
  channel.onmessage = (event) => {
    if (['account', 'signedOut', 'guest'].includes(event.data))
      authSession.externalChange(event.data).catch(() => {})
  }
