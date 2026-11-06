import test from 'node:test'
import assert from 'node:assert/strict'
import {
  slateToday,
  gameStatusLabel,
  gameScore,
  gameWinner,
  gameAccessibilityLabel,
  gameBattingSide,
  sortGamesForDisplay,
} from '../src/services/game-display.js'

test('live games precede upcoming games, finals, and postponements without mutating the slate', () => {
  const game = (id, status, start_time) => ({ id, status, start_time })
  const games = [
    game('postponed', 'postponed', '2026-11-04T17:00:00Z'),
    game('final', 'final', '2026-11-04T16:00:00Z'),
    game('upcoming-later', 'scheduled', '2026-11-04T23:00:00Z'),
    game('live-first', 'live', '2026-11-04T18:00:00Z'),
    game('upcoming-sooner', 'scheduled', '2026-11-04T22:00:00Z'),
    game('live-doubleheader', 'live', '2026-11-04T21:00:00Z'),
  ]
  const original = [...games]
  Object.freeze(games)
  assert.deepEqual(
    sortGamesForDisplay(games).map((game) => game.id),
    ['live-first', 'live-doubleheader', 'upcoming-sooner', 'upcoming-later', 'final', 'postponed'],
  )
  assert.deepEqual(games, original)
})

test('TBD and unavailable start times follow known times, with stable ties and fallback statuses', () => {
  const games = [
    { id: 'tbd', status: 'scheduled', start_time_tbd: true, start_time: '2026-11-04T00:00:00Z' },
    { id: 'unknown-time', status: 'scheduled', start_time: null },
    { id: 'first', status: 'scheduled', start_time: '2026-11-04T20:00:00Z' },
    { id: 'second', status: 'scheduled', start_time: '2026-11-04T15:00:00-05:00' },
    { id: 'other', status: 'other' },
    { id: 'cancelled', status: 'cancelled' },
    { id: 'final', status: 'final' },
    { id: 'suspended', status: 'suspended' },
    { id: 'delayed', status: 'delayed' },
  ]
  assert.deepEqual(
    sortGamesForDisplay(games).map((game) => game.id),
    [
      'first',
      'second',
      'tbd',
      'unknown-time',
      'suspended',
      'delayed',
      'final',
      'cancelled',
      'other',
    ],
  )
  assert.deepEqual(sortGamesForDisplay([]), [])
})

test('Eastern slate day across midnight and daylight saving time', () => {
  assert.equal(slateToday(new Date('2026-10-02T03:59:00Z')), '2026-10-01')
  assert.equal(slateToday(new Date('2026-10-02T04:00:00Z')), '2026-10-02')
  assert.equal(slateToday(new Date('2026-01-02T04:30:00Z')), '2026-01-01')
})
test('game labels and unknown scores', () => {
  assert.equal(gameStatusLabel({ status: 'live', inning: 7, inning_half: 'Middle' }), 'Mid 7')
  assert.equal(gameStatusLabel({ status: 'final', inning: 11, scheduled_innings: 9 }), 'Final / 11')
  assert.equal(gameStatusLabel({ status: 'scheduled', start_time_tbd: true }), 'Time TBD')
  assert.equal(gameStatusLabel({ status: 'postponed' }), 'Postponed')
  assert.equal(gameScore({ status: 'live', home_score: 0 }, 'home'), 0)
  assert.equal(gameScore({ status: 'live', home_score: null }, 'home'), '—')
  assert.equal(gameScore({ status: 'scheduled', home_score: 0 }, 'home'), '—')
})
test('batting team follows the live inning half and is absent during breaks or inactive games', () => {
  assert.equal(gameBattingSide({ status: 'live', inning_half: 'Top' }), 'away')
  assert.equal(gameBattingSide({ status: 'live', inning_half: 'Bottom' }), 'home')
  for (const inning_half of ['Middle', 'End', null, undefined, 'Unknown']) {
    assert.equal(gameBattingSide({ status: 'live', inning_half }), null)
  }
  for (const status of ['scheduled', 'final', 'delayed', 'postponed', 'suspended', 'cancelled']) {
    assert.equal(gameBattingSide({ status, inning_half: 'Top' }), null)
  }
})

test('winner requires known scores and a final game', () => {
  assert.equal(gameWinner({ status: 'final', home_score: 2, away_score: 1 }, 'home'), true)
  assert.equal(gameWinner({ status: 'live', home_score: 2, away_score: 1 }, 'home'), false)
  assert.equal(gameWinner({ status: 'final', home_score: 2, away_score: null }, 'home'), false)
})
test('accessible game overview describes occupancy and doubleheaders', () => {
  const label = gameAccessibilityLabel({
    status: 'live',
    inning: 6,
    inning_half: 'Top',
    outs: 1,
    first_occupied: true,
    second_occupied: false,
    third_occupied: false,
    home_team: { city: 'Boston', name: 'Red Sox' },
    away_team: { city: 'Chicago', name: 'Cubs' },
    home_score: 0,
    away_score: 2,
    doubleheader: 'Y',
    game_number: 2,
  })
  assert.match(label, /Boston Red Sox: 0/)
  assert.match(label, /Runners on first/)
  assert.match(label, /Game 2/)
  assert.match(label, /Chicago Cubs batting/)
})
