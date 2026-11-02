import test from 'node:test'
import assert from 'node:assert/strict'
import {
  slateToday,
  gameStatusLabel,
  gameScore,
  gameWinner,
  gameAccessibilityLabel,
} from '../src/services/game-display.js'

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
})
