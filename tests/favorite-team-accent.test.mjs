import assert from 'node:assert/strict'
import test from 'node:test'
import { MLB_TEAM_COLORS } from '../src/constants/team-colors.js'
import { contrastRatio } from '../src/theme/color-contrast.js'
import { activeFavoriteTeamId } from '../src/theme/favorite-team-accent.js'
import { createAppTheme } from '../src/theme/tokens.js'

test('the active account or guest owns the accent preference', () => {
  const account = { user: { favorite_team_id: 'account' }, preferences: { guestTeamId: 'guest' } }
  assert.equal(activeFavoriteTeamId({ ...account, status: 'signedIn' }), 'account')
  assert.equal(activeFavoriteTeamId({ ...account, status: 'guest' }), 'guest')
  assert.equal(activeFavoriteTeamId({ ...account, status: 'onboarding' }), 'guest')
  assert.equal(activeFavoriteTeamId({ ...account, status: 'signedOut' }), null)
  assert.equal(activeFavoriteTeamId({ ...account, status: 'signedIn', user: {} }), null)
})

test('missing colors use purple and readable secondary colors retain their exact shade', () => {
  const fallback = createAppTheme('dark')
  assert.deepEqual(createAppTheme('dark', null), fallback)
  assert.deepEqual(createAppTheme('dark', 'invalid'), fallback)
  assert.equal(createAppTheme('dark', MLB_TEAM_COLORS.MIL.secondaryColor).colors.accent, '#FFC52F')
})

test('all team accents remain readable on both appearances', () => {
  for (const mode of ['dark', 'light']) {
    for (const { name, secondaryColor } of Object.values(MLB_TEAM_COLORS)) {
      const { colors } = createAppTheme(mode, secondaryColor)
      assert.ok(contrastRatio(colors.accent, colors.accentSoft) >= 4.5)
      for (const surface of ['background', 'surface', 'surfaceElevated', 'scoreboardTrack']) {
        assert.ok(
          contrastRatio(colors.accent, colors[surface]) >= 4.5,
          `${name}: ${mode} ${surface}`,
        )
        assert.ok(contrastRatio(colors.accentStrong, colors[surface]) >= 3)
      }
      assert.ok(contrastRatio(colors.accentStrong, colors.onAccent) >= 4.5)
    }
  }
})
