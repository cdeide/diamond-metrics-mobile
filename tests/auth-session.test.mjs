import assert from 'node:assert/strict'
import test from 'node:test'
import { createAuthSession, initialPreferences } from '../src/services/auth-session.js'
import { createAuthCoordination } from '../src/services/auth-coordination.js'

const user = {
  id: 'user-1',
  username: 'fan',
  email: 'fan@example.com',
  favorite_team_id: 'account-team',
}
const rejected = (status) => Object.assign(new Error('Request failed'), { response: { status } })
const deferred = () => {
  let resolve
  const promise = new Promise((done) => {
    resolve = done
  })
  return { promise, resolve }
}

function setup(preferences = null, options = {}) {
  let stored = preferences
  let credential = 'old-refresh'
  let serial = 0
  let queue = Promise.resolve()
  const calls = { refresh: 0, login: 0, logout: 0, registered: null }
  const tokens = () => ({
    access_token: `access-${++serial}`,
    refresh_token: `refresh-${serial}`,
    expires_in: 900,
  })
  const transport = {
    login: async () => {
      calls.login++
      return tokens()
    },
    register: async (body) => {
      calls.registered = body
      return user
    },
    refresh: async () => {
      calls.refresh++
      return tokens()
    },
    logout: async () => {
      calls.logout++
    },
    authorized: async (_method, _path, body) => (body ? { ...user, ...body } : user),
  }
  const storage = {
    read: async () => stored,
    write: async (value) => {
      stored = structuredClone(value)
    },
  }
  const credentials = {
    read: async () => credential,
    write: async (value) => {
      credential = value
    },
    clear: async () => {
      credential = null
    },
  }
  const session = createAuthSession({
    transport,
    storage,
    credentials,
    coordinate: (action) => {
      const result = queue.catch(() => {}).then(action)
      queue = result
      return result
    },
    ...options,
  })
  return { session, transport, storage, credentials, calls }
}

test('first launch clears leftover secure storage and resumes setup drafts', async () => {
  const { session, credentials } = setup()
  await session.restore()
  assert.equal(session.getState().status, 'onboarding')
  assert.equal(await credentials.read(), null)
  await session.saveDraft({ stage: 'appearance', guestTeamId: 'team-1' })
  await session.restore()
  assert.equal(session.getState().preferences.stage, 'appearance')
  assert.equal(session.getState().preferences.guestTeamId, 'team-1')
})

test('native development reload starts at team selection after finishing as a guest', async () => {
  const { session, calls } = setup({ stage: 'account', guestTeamId: 'favorite-team' })
  await session.restore({ replayOnboarding: true })
  assert.equal(session.getState().preferences.stage, 'team')
  await session.saveDraft({ stage: 'players' })
  await session.togglePlayerPick({ id: 'one', name: 'Favorite player' }, 'search')
  await session.saveDraft({ stage: 'appearance' })
  await session.saveDraft({ stage: 'account' })
  await session.continueAsGuest()
  assert.equal(session.getState().status, 'guest')
  await session.restore({ replayOnboarding: true })
  assert.equal(session.getState().status, 'onboarding')
  assert.equal(session.getState().preferences.stage, 'team')
  assert.equal(session.getState().preferences.guestTeamId, 'favorite-team')
  assert.equal(session.getState().preferences.guestPlayerPicks[0].id, 'one')
  assert.equal(calls.refresh, 0)
  await session.restore()
  assert.equal(session.getState().status, 'guest')
})

test('guest is remembered and does not call authentication endpoints', async () => {
  const { session, calls } = setup()
  await session.restore()
  await session.continueAsGuest()
  await session.restore()
  assert.equal(session.getState().status, 'guest')
  assert.equal(calls.refresh, 0)
})

test('signup copies guest team, login loads account preferences, and logout keeps guest preferences', async () => {
  const { session, calls, credentials } = setup()
  await session.restore()
  await session.saveDraft({ guestTeamId: 'guest-team' })
  await session.signUp({
    username: 'fan',
    email: 'fan@example.com',
    password: 'a long passphrase here',
  })
  assert.equal(calls.registered.favorite_team_id, 'guest-team')
  assert.equal(session.getState().user.favorite_team_id, 'account-team')
  await session.setFavoriteTeam('new-account-team')
  assert.equal(session.getState().user.favorite_team_id, 'new-account-team')
  assert.equal(session.getState().preferences.guestTeamId, 'guest-team')
  await session.signOut()
  assert.equal(session.getState().status, 'signedOut')
  assert.equal(await credentials.read(), null)
  assert.equal(session.getState().preferences.guestTeamId, 'guest-team')
})

test('player picks survive changing teams, back navigation and reopening, and signup copies only final IDs and sources', async () => {
  const { session, calls } = setup({ stage: 'players' })
  const first = { id: 'one', name: 'First Player' }
  const second = { id: 'two', name: 'Second Player' }
  await session.restore()
  assert.deepEqual(session.getState().preferences.guestPlayerPicks, [])
  await session.togglePlayerPick(first, 'team')
  await session.togglePlayerPick(second, 'league')
  await session.saveDraft({ stage: 'team', guestTeamId: null })
  await session.saveDraft({ stage: 'players' })
  await session.restore()
  assert.equal(session.getState().preferences.guestPlayerPicks.length, 2)
  await session.togglePlayerPick(first, 'search')
  await session.togglePlayerPick(first, 'search')
  await session.continueAsGuest()
  await session.restore()
  assert.equal(session.getState().status, 'guest')
  await session.signUp({ username: 'fan' })
  assert.deepEqual(calls.registered.favorite_players, [
    { player_id: 'two', source: 'league' },
    { player_id: 'one', source: 'search' },
  ])
})

test('existing-account login keeps player picks separate from the guest draft', async () => {
  const { session, transport, calls } = setup()
  await session.restore()
  await session.togglePlayerPick({ id: 'guest-player', name: 'Guest pick' }, 'search')
  transport.authorized = async () => ({ ...user, favorite_player_ids: ['account-player'] })
  await session.signIn('fan', 'pass')
  assert.deepEqual(session.getState().user.favorite_player_ids, ['account-player'])
  assert.equal(calls.registered, null)
  await session.signOut()
  assert.equal(session.getState().preferences.guestPlayerPicks[0].id, 'guest-player')
})

test('successful registration followed by failed login is reported distinctly', async () => {
  const { session, transport } = setup()
  await session.restore()
  transport.login = async () => {
    throw new Error('Offline')
  }
  await assert.rejects(
    session.signUp({ username: 'fan' }),
    (error) => error.accountCreated === true,
  )
  assert.equal(session.getState().user, null)
})

test('restoration distinguishes transient failure from rejected session', async () => {
  const { session, transport, credentials } = setup({
    ...initialPreferences,
    setupComplete: true,
    mode: 'account',
  })
  transport.refresh = async () => {
    throw new Error('Offline')
  }
  await session.restore()
  assert.equal(session.getState().status, 'restoreError')
  assert.equal(await credentials.read(), 'old-refresh')
  transport.refresh = async () => {
    throw rejected(401)
  }
  await session.restore()
  assert.equal(session.getState().status, 'signedOut')
  assert.equal(await credentials.read(), null)
})

test('parallel protected requests share refresh and retry only once', async () => {
  const { session, transport, calls } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  transport.authorized = async (_method, _path, _body, token) => {
    if (token === 'access-1') throw rejected(401)
    return user
  }
  await Promise.all([session.request('get', '/auth/me'), session.request('get', '/auth/me')])
  assert.equal(calls.refresh, 1)
  transport.authorized = async () => {
    throw rejected(401)
  }
  await assert.rejects(session.request('get', '/auth/me'))
  assert.equal(session.getState().status, 'signedOut')
})

test('logout suppresses restoration until pending server revocation succeeds', async () => {
  const { session, transport, credentials, calls } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  transport.logout = async () => {
    throw new Error('Offline')
  }
  await session.signOut()
  assert.equal(session.getState().preferences.logoutPending, true)
  assert.equal(await credentials.read(), 'refresh-1')
  await session.restore()
  assert.equal(session.getState().status, 'restoreError')
  assert.equal(calls.refresh, 0)
  await assert.rejects(session.signIn('other', 'password'))
  assert.equal(calls.login, 1)
  transport.logout = async () => {}
  await session.signIn('other', 'password')
  assert.equal(session.getState().preferences.logoutPending, false)
  assert.equal(session.getState().status, 'signedIn')
})

test('a late profile response cannot restore a signed-out account', async () => {
  const { session, transport } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  const waiting = deferred()
  transport.authorized = () => waiting.promise
  const request = session.setFavoriteTeam('team-2')
  await session.signOut()
  waiting.resolve({ ...user, favorite_team_id: 'team-2' })
  await assert.rejects(request)
  assert.equal(session.getState().user, null)
  assert.equal(session.getState().status, 'signedOut')
})

test('external tab logout clears local identity without refreshing', async () => {
  const { session, storage, calls } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  await storage.write({ ...initialPreferences, setupComplete: true, logoutPending: true })
  await session.externalChange('signedOut')
  assert.equal(session.getState().user, null)
  assert.equal(session.getState().status, 'signedOut')
  assert.equal(calls.refresh, 0)
})

test('a missed account-change notification cannot replay a write against the new account', async () => {
  const { session, storage, transport, calls } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  let writes = 0
  transport.authorized = async () => {
    writes++
    const latest = await storage.read()
    await storage.write({ ...latest, sessionRevision: latest.sessionRevision + 1 })
    throw rejected(401)
  }
  await assert.rejects(session.setFavoriteTeam('team-2'), /Session changed/)
  assert.equal(writes, 1)
  assert.equal(calls.refresh, 0)
  assert.equal(session.getState().user, null)
  assert.equal((await storage.read()).mode, 'account')
})

test('a stale tab cannot log out the newer shared account', async () => {
  const { session, storage, calls } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  const latest = await storage.read()
  await storage.write({ ...latest, sessionRevision: latest.sessionRevision + 1 })
  await session.signOut()
  assert.equal(calls.logout, 0)
  assert.equal((await storage.read()).mode, 'account')
  assert.equal(session.getState().user, null)
})

test('a stale guest transition cannot overwrite the newer shared account', async () => {
  const { session, storage, calls } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  const latest = await storage.read()
  await storage.write({ ...latest, sessionRevision: latest.sessionRevision + 1 })
  await assert.rejects(session.continueAsGuest(), /Session changed/)
  assert.equal(calls.logout, 0)
  assert.equal((await storage.read()).mode, 'account')
})

test('guest choice survives completion of an offline logout', async () => {
  const { session, transport } = setup()
  await session.restore()
  await session.signIn('fan', 'password')
  transport.logout = async () => {
    throw new Error('Offline')
  }
  await session.continueAsGuest()
  assert.equal(session.getState().preferences.logoutPending, true)
  transport.logout = async () => {}
  await session.restore()
  assert.equal(session.getState().status, 'guest')
  assert.equal(session.getState().preferences.logoutPending, false)
})

test('failure to persist a rotated refresh token revokes the replacement', async () => {
  const { session, credentials, calls } = setup()
  await session.restore()
  credentials.write = async () => {
    throw new Error('Secure storage unavailable')
  }
  await assert.rejects(session.signIn('fan', 'password'), /Secure storage unavailable/)
  assert.equal(calls.logout, 1)
  assert.equal(session.getState().user, null)
})

test('missing native credentials return to sign-in without a refresh request', async () => {
  const { session, credentials, calls, storage } = setup({
    ...initialPreferences,
    setupComplete: true,
    mode: 'account',
    guestTeamId: 'guest-team',
  })
  await credentials.clear()
  await session.restore()
  assert.equal(session.getState().status, 'signedOut')
  assert.equal((await storage.read()).mode, 'signedOut')
  assert.equal(session.getState().preferences.guestTeamId, 'guest-team')
  await session.restore()
  assert.equal(session.getState().status, 'signedOut')
  assert.equal(calls.refresh, 0)
  await session.signIn('fan', 'password')
  assert.equal(session.getState().status, 'signedIn')
})

test('browser restoration uses its cookie when there is no JavaScript refresh token', async () => {
  const { session, credentials, transport, calls } = setup(
    { ...initialPreferences, setupComplete: true, mode: 'account' },
    { usesRefreshCookie: true },
  )
  await credentials.clear()
  transport.refresh = async (token) => {
    calls.refresh++
    assert.equal(token, null)
    return { access_token: 'browser-access', expires_in: 900 }
  }
  await session.restore()
  assert.equal(session.getState().status, 'signedIn')
  assert.equal(calls.refresh, 1)
  assert.equal(await credentials.read(), null)
})

test('secure storage read errors remain retryable and preserve account mode', async () => {
  const { session, credentials, calls, storage } = setup({
    ...initialPreferences,
    setupComplete: true,
    mode: 'account',
  })
  const read = credentials.read
  credentials.read = async () => {
    throw new Error('Storage temporarily unavailable')
  }
  await session.restore()
  assert.equal(session.getState().status, 'restoreError')
  assert.equal((await storage.read()).mode, 'account')
  assert.equal(calls.refresh, 0)
  credentials.read = read
  await session.restore()
  assert.equal(session.getState().status, 'signedIn')
})

test('refresh throttling preserves credentials and supports a later retry', async () => {
  const { session, transport, credentials, storage } = setup({
    ...initialPreferences,
    setupComplete: true,
    mode: 'account',
  })
  const refresh = transport.refresh
  transport.refresh = async () => {
    throw rejected(429)
  }
  await session.restore()
  assert.equal(session.getState().status, 'restoreError')
  assert.equal((await storage.read()).mode, 'account')
  assert.equal(await credentials.read(), 'old-refresh')
  transport.refresh = refresh
  await session.restore()
  assert.equal(session.getState().status, 'signedIn')
})

test('browsers without Web Locks can complete setup and remember guest preferences', async () => {
  const coordination = createAuthCoordination({ web: true, locks: undefined })
  const { session, calls } = setup(null, coordination)
  await session.restore()
  assert.equal(session.getState().status, 'onboarding')
  await session.saveDraft({ stage: 'appearance', guestTeamId: 'guest-team' })
  await session.continueAsGuest()
  await session.setFavoriteTeam('other-team')
  await session.restore()
  assert.equal(session.getState().status, 'guest')
  assert.equal(session.getState().preferences.guestTeamId, 'other-team')
  await assert.rejects(session.signIn('fan', 'password'), /Web Locks/)
  await assert.rejects(session.signUp({ username: 'fan' }), /Web Locks/)
  assert.equal(session.getState().status, 'guest')
  assert.deepEqual(calls, { refresh: 0, login: 0, logout: 0, registered: null })
})

test('supported browser authentication still runs inside Web Locks', async () => {
  let locked = false
  const coordination = createAuthCoordination({
    web: true,
    locks: {
      request: async (name, action) => {
        assert.equal(name, 'diamond-metrics-auth')
        locked = true
        try {
          return await action()
        } finally {
          locked = false
        }
      },
    },
  })
  const { session, transport } = setup(null, coordination)
  const login = transport.login
  transport.login = async (...args) => {
    assert.equal(locked, true)
    return login(...args)
  }
  await session.restore()
  await session.signIn('fan', 'password')
  assert.equal(session.getState().status, 'signedIn')
})
