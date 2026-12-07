import assert from 'node:assert/strict'
import test from 'node:test'
import {
  playersAPI,
  teamsAPI,
  battingStatsAPI,
  pitchingStatsAPI,
  fieldingStatsAPI,
} from '../src/services/api.js'
import {
  ageFromDate,
  fetchPlayerProfile,
  preferredStatMode,
} from '../src/services/player-profile.js'

const player = { id: 'player-1', team_id: 'team-1', position: 'RF' }
const response = (data) => async () => ({ data })
const failure = (status) => async () => {
  throw { response: { status } }
}

function stubProfileRequests(context) {
  context.mock.method(fieldingStatsAPI, 'getByPlayer', response([]))
  context.mock.method(playersAPI, 'getById', response(player))
  context.mock.method(teamsAPI, 'getById', response({ id: 'team-1' }))
  context.mock.method(battingStatsAPI, 'getByPlayer', response({ home_runs: 0 }))
  context.mock.method(pitchingStatsAPI, 'getByPlayer', response({ era: 2.5 }))
}

test('profile loading retains the player, team, and both stat groups', async (context) => {
  stubProfileRequests(context)
  const profile = await fetchPlayerProfile(player.id)
  assert.deepEqual(profile.player, player)
  assert.deepEqual(profile.team, { id: 'team-1' })
  assert.deepEqual(profile.batting, { home_runs: 0 })
  assert.deepEqual(profile.pitching, { era: 2.5 })
  assert.deepEqual(profile.failed, {
    team: false,
    batting: false,
    pitching: false,
    fielding: false,
  })
  assert.deepEqual(playersAPI.getById.mock.calls[0].arguments, [player.id])
  assert.deepEqual(teamsAPI.getById.mock.calls[0].arguments, [player.team_id])
  assert.deepEqual(battingStatsAPI.getByPlayer.mock.calls[0].arguments, [player.id])
})

test('missing optional data differs from failed requests without discarding available stats', async (context) => {
  stubProfileRequests(context)
  context.mock.method(teamsAPI, 'getById', failure(503))
  context.mock.method(pitchingStatsAPI, 'getByPlayer', failure(404))
  const profile = await fetchPlayerProfile(player.id)
  assert.equal(profile.team, null)
  assert.equal(profile.pitching, null)
  assert.deepEqual(profile.batting, { home_runs: 0 })
  assert.deepEqual(profile.failed, { team: true, batting: false, pitching: false, fielding: false })
})

test('a missing player rejects the profile request before optional requests run', async (context) => {
  stubProfileRequests(context)
  context.mock.method(playersAPI, 'getById', failure(404))
  await assert.rejects(fetchPlayerProfile(player.id), (error) => error.response.status === 404)
  assert.equal(teamsAPI.getById.mock.callCount(), 0)
  assert.equal(battingStatsAPI.getByPlayer.mock.callCount(), 0)
})

test('the initial stat tab respects position and available stat groups', () => {
  assert.equal(preferredStatMode({ player, batting: {}, pitching: {} }), 'batting')
  assert.equal(preferredStatMode({ player, fielding: [{ position: 'RF', uzr: 0 }] }), 'fielding')
  assert.equal(preferredStatMode({ player: { position: 'SP' } }), 'pitching')
  assert.equal(
    preferredStatMode({ player: { position: 'SP' }, batting: {}, pitching: {} }),
    'pitching',
  )
  assert.equal(preferredStatMode({ player, batting: null, pitching: {} }), 'pitching')
  assert.equal(
    preferredStatMode({ player: { position: 'SP' }, batting: {}, pitching: null }),
    'batting',
  )
})

test('age changes on the birthday and unavailable dates remain unavailable', () => {
  assert.equal(ageFromDate('2000-11-02', new Date(2026, 10, 1)), 25)
  assert.equal(ageFromDate('2000-11-02', new Date(2026, 10, 2)), 26)
  assert.equal(ageFromDate('2000-11-02', new Date(2026, 10, 3)), 26)
  assert.equal(ageFromDate(null), '—')
  assert.equal(ageFromDate('invalid'), '—')
})

test('fielding rows retain their position and team scope, including a recorded zero', async (context) => {
  stubProfileRequests(context)
  context.mock.method(
    fieldingStatsAPI,
    'getByPlayer',
    response([
      { id: 'total', team_id: null, position: 'RF', uzr: 1 },
      { id: 'stint', team_id: 'other', position: 'RF', uzr: 0 },
    ]),
  )
  context.mock.method(teamsAPI, 'getById', response({ abbreviation: 'PHI' }))
  const { fielding } = await fetchPlayerProfile(player.id)
  assert.deepEqual(
    fielding.map(({ team_label, uzr }) => [team_label, uzr]),
    [
      ['All teams', 1],
      ['PHI', 0],
    ],
  )
})

test('fielding failure preserves hitting and pitching data for retry', async (context) => {
  stubProfileRequests(context)
  context.mock.method(fieldingStatsAPI, 'getByPlayer', failure(503))
  const profile = await fetchPlayerProfile(player.id)
  assert.deepEqual(profile.fielding, [])
  assert.equal(profile.failed.fielding, true)
  assert.equal(profile.batting.home_runs, 0)
})
