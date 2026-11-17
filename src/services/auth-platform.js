import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import api from './api'
import { createAuthSession } from './auth-session'
import { createAuthCoordination } from './auth-coordination'

const TOKEN_KEY = 'diamond-metrics-refresh-v1'
const web = Platform.OS === 'web'
const { coordinate, requireAuthentication, guestOnly } = createAuthCoordination({
  web,
  locks: globalThis.navigator?.locks,
})
const STORAGE_KEY = guestOnly
  ? '@diamond-metrics/guest-preferences-v1'
  : '@diamond-metrics/auth-preferences-v1'
const prefix = web ? '/auth/browser' : '/auth'
const options = {
  timeout: 15000,
  withCredentials: web,
  headers: web ? { 'X-Diamond-CSRF': '1' } : {},
}
const channel =
  web && !guestOnly && typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('diamond-metrics-auth')
    : null

export const authSession = createAuthSession({
  coordinate,
  requireAuthentication,
  usesRefreshCookie: web,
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
