// Platform-independent session state machine; storage and transport are injected for tests.
export const initialPreferences = {
  setupComplete: false,
  stage: 'team',
  mode: 'signedOut',
  guestTeamId: null,
  guestPlayerPicks: [],
  logoutPending: false,
  sessionRevision: 0,
}

export function authErrorMessage(error) {
  const status = error.response?.status
  if (status === 401)
    return 'Your sign-in details or session are no longer valid. Please sign in again.'
  if (status === 429) return 'Too many attempts. Please wait before trying again.'
  if (status === 403)
    return 'Unable to sign in from this browser. Please try again or continue as a guest.'
  const detail = error.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail))
    return detail.map((item) => `${item.loc.at(-1)}: ${item.msg}`).join('\n')
  return error.message || 'Unable to connect. Please try again.'
}

export function createAuthSession({
  transport,
  storage,
  credentials,
  coordinate = (action) => action(),
  broadcast = () => {},
  requireAuthentication = () => {},
  usesRefreshCookie = false,
}) {
  let state = {
    status: 'restoring',
    user: null,
    preferences: { ...initialPreferences },
    error: null,
  }
  let access = null
  let expiresAt = 0
  let generation = 0
  let refreshFlight = null
  const listeners = new Set()
  const publish = (changes) => {
    state = { ...state, ...changes }
    listeners.forEach((listener) => listener(state))
  }
  const checkGeneration = (expected) => {
    if (generation !== expected) throw new Error('Session changed. Please try again.')
  }
  const readPreferences = async () => ({ ...initialPreferences, ...(await storage.read()) })
  // Every write runs inside coordinate(), including drafts and guest changes.
  const save = async (changes) => {
    const preferences = { ...(await readPreferences()), ...changes }
    await storage.write(preferences)
    publish({ preferences })
  }
  const clearAccess = () => {
    access = null
    expiresAt = 0
  }
  const clearIdentity = (error = null) => {
    generation += 1
    clearAccess()
    publish({ status: 'signedOut', user: null, error })
  }
  const checkSharedSession = async (expected, revision) => {
    const latest = await readPreferences()
    checkGeneration(expected)
    if (latest.sessionRevision !== revision || latest.mode !== 'account' || latest.logoutPending) {
      clearIdentity('Your account changed in another tab. Please reopen your account.')
      publish({ preferences: latest })
      throw new Error('Session changed. Please try again.')
    }
  }
  const acceptTokens = async (tokens, expected) => {
    // A queued logout must be able to revoke the replacement even after cancellation.
    if (tokens.refresh_token) {
      try {
        await credentials.write(tokens.refresh_token)
      } catch (error) {
        await transport.logout(tokens.refresh_token).catch(() => {})
        throw error
      }
    }
    checkGeneration(expected)
    access = tokens.access_token
    expiresAt = Date.now() + tokens.expires_in * 1000
  }
  const revokePending = async () => {
    const latest = await readPreferences()
    if (!latest.logoutPending) return
    requireAuthentication()
    await transport.logout(await credentials.read())
    await credentials.clear()
    // Preserve a guest choice made while revocation was offline.
    await save({ logoutPending: false })
  }
  const invalidate = async (expected, revision) => {
    await checkSharedSession(expected, revision)
    clearIdentity('Your session expired. Please sign in again.')
    await save({ mode: 'signedOut', sessionRevision: revision + 1 })
    await credentials.clear()
    broadcast('signedOut')
  }
  const refresh = () => {
    if (refreshFlight?.generation === generation) return refreshFlight.promise
    const expected = generation
    const revision = state.preferences.sessionRevision
    const flight = { generation: expected }
    flight.promise = coordinate(async () => {
      await checkSharedSession(expected, revision)
      try {
        requireAuthentication()
        const token = await credentials.read()
        if (!usesRefreshCookie && !token) {
          await invalidate(expected, revision)
          throw new Error('Your session expired. Please sign in again.')
        }
        await acceptTokens(await transport.refresh(token), expected)
        return access
      } catch (error) {
        if (error.response?.status === 401 && generation === expected)
          await invalidate(expected, revision)
        throw error
      }
    }).finally(() => {
      if (refreshFlight === flight) refreshFlight = null
    })
    refreshFlight = flight
    return flight.promise
  }
  const request = async (method, path, body) => {
    const expected = generation
    const revision = state.preferences.sessionRevision
    await checkSharedSession(expected, revision)
    if (!access || Date.now() >= expiresAt - 30000) await refresh()
    checkGeneration(expected)
    const original = access
    try {
      const response = await transport.authorized(method, path, body, access)
      await checkSharedSession(expected, revision)
      return response
    } catch (error) {
      await checkSharedSession(expected, revision)
      if (error.response?.status !== 401) throw error
      if (access === original) await refresh()
      await checkSharedSession(expected, revision)
      try {
        const response = await transport.authorized(method, path, body, access)
        await checkSharedSession(expected, revision)
        return response
      } catch (retryError) {
        if (generation === expected && retryError.response?.status === 401)
          await coordinate(() => invalidate(expected, revision))
        throw retryError
      }
    }
  }
  const restore = async ({ replayOnboarding = false } = {}) => {
    const expected = ++generation
    clearAccess()
    publish({ status: 'restoring', user: null, error: null })
    try {
      await coordinate(async () => {
        checkGeneration(expected)
        const stored = await storage.read()
        if (!stored) await credentials.clear()
        checkGeneration(expected)
        publish({ preferences: { ...initialPreferences, ...stored } })
        if (state.preferences.logoutPending) await revokePending()
      })
      checkGeneration(expected)
      if (replayOnboarding) {
        publish({ status: 'onboarding', preferences: { ...state.preferences, stage: 'team' } })
        return
      }
      if (state.preferences.mode === 'account') {
        await refresh()
        const user = await request('get', '/auth/me')
        checkGeneration(expected)
        publish({ user, status: 'signedIn' })
      } else {
        let status = 'signedOut'
        if (!state.preferences.setupComplete) status = 'onboarding'
        else if (state.preferences.mode === 'guest') status = 'guest'
        publish({ status })
      }
    } catch (error) {
      if (generation === expected)
        publish({ status: 'restoreError', user: null, error: authErrorMessage(error) })
    }
  }
  const signIn = async (identifier, password) => {
    requireAuthentication()
    const expected = ++generation
    clearAccess()
    await coordinate(async () => {
      await revokePending()
      checkGeneration(expected)
      const latest = await readPreferences()
      await acceptTokens(await transport.login(identifier, password), expected)
      await save({
        mode: 'account',
        setupComplete: true,
        sessionRevision: latest.sessionRevision + 1,
      })
    })
    const user = await request('get', '/auth/me')
    checkGeneration(expected)
    publish({ status: 'signedIn', user, error: null })
    broadcast('account')
  }
  const signUp = async (fields) => {
    requireAuthentication()
    const expected = ++generation
    await transport.register({
      ...fields,
      favorite_team_id: state.preferences.guestTeamId,
      favorite_players: state.preferences.guestPlayerPicks.map(({ id, source }) => ({
        player_id: id,
        source,
      })),
    })
    try {
      checkGeneration(expected)
      await signIn(fields.username, fields.password)
    } catch (cause) {
      const error = new Error('Your account was created. Please sign in to continue.')
      error.accountCreated = true
      error.cause = cause
      throw error
    }
  }
  const signOut = async () => {
    const revision = state.preferences.sessionRevision
    clearIdentity()
    try {
      await coordinate(async () => {
        const latest = await readPreferences()
        // A stale tab must not revoke a different account's shared cookie.
        if (latest.sessionRevision !== revision) {
          publish({ preferences: latest })
          return
        }
        await save({
          mode: 'signedOut',
          logoutPending: true,
          setupComplete: true,
          sessionRevision: revision + 1,
        })
        broadcast('signedOut')
        await revokePending()
      })
    } catch {
      publish({ error: 'Unable to finish signing out. Connect and retry before closing the app.' })
    }
  }
  const continueAsGuest = async () => {
    if (state.preferences.mode === 'account') await signOut()
    if (state.preferences.mode === 'account')
      throw new Error('Session changed. Please try again before choosing guest access.')
    const expected = ++generation
    const revision = state.preferences.sessionRevision
    clearAccess()
    await coordinate(async () => {
      const latest = await readPreferences()
      checkGeneration(expected)
      if (latest.sessionRevision !== revision) throw new Error('Session changed. Please try again.')
      await save({ setupComplete: true, mode: 'guest', sessionRevision: revision + 1 })
      publish({ status: 'guest', user: null, error: null })
      broadcast('guest')
    })
  }
  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    restore,
    signIn,
    signUp,
    signOut,
    continueAsGuest,
    request,
    saveDraft: (changes) => coordinate(() => save(changes)),
    togglePlayerPick: (player, source) =>
      coordinate(async () => {
        const { guestPlayerPicks } = await readPreferences()
        const alreadySelected = guestPlayerPicks.some((pick) => pick.id === player.id)
        await save({
          guestPlayerPicks: alreadySelected
            ? guestPlayerPicks.filter((pick) => pick.id !== player.id)
            : [...guestPlayerPicks, { id: player.id, name: player.name, source }],
        })
      }),
    openSignIn: () => publish({ status: 'signedOut', error: null }),
    externalChange: async (mode) => {
      clearIdentity()
      if (mode === 'account') await restore()
      else {
        const preferences = await readPreferences()
        publish({ preferences, status: preferences.mode === 'guest' ? 'guest' : 'signedOut' })
      }
    },
    setFavoriteTeam: async (teamId) => {
      if (state.status === 'signedIn') {
        const expected = generation
        const user = await request('patch', '/auth/me/preferences', { favorite_team_id: teamId })
        checkGeneration(expected)
        publish({ user })
      } else await coordinate(() => save({ guestTeamId: teamId }))
    },
  }
}
