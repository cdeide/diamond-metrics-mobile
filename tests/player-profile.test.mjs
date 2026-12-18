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
  availableStatModes,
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
  context.mock.method(battingStatsAPI, 'snapshot', failure(404))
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
    snapshot: false,
  })
  assert.deepEqual(playersAPI.getById.mock.calls[0].arguments, [player.id, undefined])
  assert.deepEqual(teamsAPI.getById.mock.calls[0].arguments, [player.team_id, undefined])
  assert.deepEqual(battingStatsAPI.getByPlayer.mock.calls[0].arguments, [
    player.id,
    undefined,
    undefined,
  ])
})

test('missing optional data differs from failed requests without discarding available stats', async (context) => {
  stubProfileRequests(context)
  context.mock.method(teamsAPI, 'getById', failure(503))
  context.mock.method(pitchingStatsAPI, 'getByPlayer', failure(404))
  const profile = await fetchPlayerProfile(player.id)
  assert.equal(profile.team, null)
  assert.equal(profile.pitching, null)
  assert.deepEqual(profile.batting, { home_runs: 0 })
  assert.deepEqual(profile.failed, {
    team: true,
    batting: false,
    pitching: false,
    fielding: false,
    snapshot: false,
  })
})

test('a missing player rejects the profile request before optional requests run', async (context) => {
  stubProfileRequests(context)
  context.mock.method(playersAPI, 'getById', failure(404))
  await assert.rejects(fetchPlayerProfile(player.id), (error) => error.response.status === 404)
  assert.equal(teamsAPI.getById.mock.callCount(), 0)
  assert.equal(battingStatsAPI.getByPlayer.mock.callCount(), 0)
})

test('the initial stat tab respects position and available stat groups', () => {
  assert.equal(
    preferredStatMode({ player, batting: { at_bats: 1 }, pitching: { games_played: 1 } }),
    'batting',
  )
  assert.equal(preferredStatMode({ player, fielding: [{ position: 'RF', uzr: 0 }] }), 'fielding')
  assert.equal(preferredStatMode({ player: { position: 'SP' } }), 'pitching')
  assert.equal(
    preferredStatMode({
      player: { position: 'SP' },
      batting: { at_bats: 1 },
      pitching: { games_played: 1 },
    }),
    'pitching',
  )
  assert.equal(
    preferredStatMode({ player, batting: null, pitching: { games_played: 1 } }),
    'pitching',
  )
  assert.equal(
    preferredStatMode({ player: { position: 'SP' }, batting: { at_bats: 1 }, pitching: null }),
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

test('the selected year and abort signal apply to every stat request', async (context) => {
  stubProfileRequests(context)
  const { signal } = new AbortController()
  const profile = await fetchPlayerProfile(player.id, 2024, signal)
  for (const method of [
    battingStatsAPI.getByPlayer,
    battingStatsAPI.snapshot,
    pitchingStatsAPI.getByPlayer,
    fieldingStatsAPI.getByPlayer,
  ]) {
    assert.deepEqual(method.mock.calls[0].arguments, [player.id, 2024, signal])
  }
  assert.equal(profile.season, 2024)
})

test('a season snapshot keeps offense available when the batting line fails', async (context) => {
  stubProfileRequests(context)
  context.mock.method(battingStatsAPI, 'getByPlayer', failure(503))
  context.mock.method(
    battingStatsAPI,
    'snapshot',
    response({ season: 2026, stats: { mlb: { season: { plateAppearances: 12 } } } }),
  )
  const profile = await fetchPlayerProfile(player.id)
  assert.equal(profile.season, 2026)
  assert.equal(profile.failed.batting, true)
  assert.deepEqual(availableStatModes(profile), ['batting', 'pitching'])
})

test('a two-way DH has no Defense tab from a zero fielding component or pitching split', () => {
  const profile = {
    player: { position: 'TWP' },
    batting: { at_bats: 32, fielding_runs: 0 },
    pitching: { games_played: 2 },
    fielding: [
      { position: 'P', uzr: 0 },
      { position: 'DH', uzr: 0 },
    ],
  }
  assert.deepEqual(availableStatModes(profile), ['batting', 'pitching'])
  assert.equal(preferredStatMode(profile), 'batting')
})

test('role availability uses recorded contributions in this season', () => {
  const batting = { at_bats: 3, hits: 0, batting_average: 0 }
  assert.deepEqual(
    availableStatModes({
      batting,
      fielding: [{ position: 'CF', uzr: 0 }],
      pitching: { games_played: 0 },
    }),
    ['batting', 'fielding'],
  )
  assert.deepEqual(
    availableStatModes({
      batting: { good_play_runs: 0, component_stat_source: { source: 'Baseball-Reference' } },
    }),
    ['fielding'],
  )
  const snapshot = { stats: { mlb: { season: { plateAppearances: 0 } } } }
  assert.deepEqual(
    availableStatModes({
      snapshot,
      batting: { at_bats: 0 },
      pitching: { games_played: 1, innings_pitched: 0 },
    }),
    ['pitching'],
  )
  assert.deepEqual(availableStatModes({ snapshot, batting: { stolen_bases: 1 } }), ['batting'])
  assert.deepEqual(
    availableStatModes({ batting: {}, pitching: {}, fielding: [{ position: 'SS', uzr: null }] }),
    [],
  )
})
