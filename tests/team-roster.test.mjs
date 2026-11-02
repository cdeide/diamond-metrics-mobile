import assert from 'node:assert/strict'
import test from 'node:test'
import { findRosterLeader, isHitter, isPitcher } from '../src/services/team-roster.js'

test('two-way players remain eligible for both roster filters', () => {
  const player = { position: 'TWP', batting_stats: {}, pitching_stats: {} }
  assert.equal(isPitcher(player), true)
  assert.equal(isHitter(player), true)
  assert.equal(isHitter({ position: 'SP' }), false)
  assert.equal(isPitcher({ position: 'RF' }), false)
})

test('leaders exclude unplayed and unavailable stats, break ties by name, and preserve roster order', () => {
  const player = (last_name, value, games_played = 1) => ({
    last_name,
    pitching_stats: { era: value, games_played },
  })
  const roster = [
    player('Zulu', 2),
    player('No games', 0, 0),
    player('Alpha', 2),
    player('Missing', null),
  ]
  const originalOrder = [...roster]
  assert.equal(findRosterLeader(roster, 'era', 'pitching_stats', true).last_name, 'Alpha')
  assert.deepEqual(roster, originalOrder)
  assert.equal(findRosterLeader([], 'era', 'pitching_stats'), undefined)
})
