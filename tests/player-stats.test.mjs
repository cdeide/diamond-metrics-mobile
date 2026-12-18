import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatStat,
  leagueComparison,
  referenceMetrics,
  mlbWar,
} from '../src/services/player-stats.js'

test('unavailable data stays distinct from an actual zero', () => {
  assert.equal(formatStat(null, 3), '—')
  assert.equal(formatStat(undefined), '—')
  assert.equal(formatStat(0), '0')
  assert.equal(formatStat(0, 3), '.000')
})

test('baseball rates and innings retain their display conventions', () => {
  assert.equal(formatStat(0.3, 3), '.300')
  assert.equal(formatStat(6.2, 1), '6.2')
  assert.equal(formatStat(13.5, 2), '13.50')
})

test('supplemental profile cards require attribution and a value for the selected section', () => {
  const stats = {
    war: 4.2,
    bwar: 3.1,
    waa: -0.3,
    outfield_arm_runs: 0,
    good_play_runs: -1,
    catcher_runs: null,
  }
  assert.deepEqual(referenceMetrics(stats, 'defense'), [])
  stats.component_stat_source = { source: 'Baseball-Reference', release_date: '2026-05-02' }
  assert.deepEqual(
    referenceMetrics(stats, 'defense').map(([key]) => key),
    ['outfield_arm_runs', 'good_play_runs'],
  )
  assert.deepEqual(
    referenceMetrics(stats, 'value').map(([key]) => key),
    ['waa', 'bwar'],
  )
  assert.equal(mlbWar[1], 'MLB WAR')
  assert.equal(referenceMetrics(stats, 'value').find(([key]) => key === 'bwar')[1], 'bWAR')
  stats.catcher_runs = 0
  assert.ok(referenceMetrics(stats, 'defense').some(([key]) => key === 'catcher_runs'))
  assert.deepEqual(referenceMetrics(null, 'value'), [])
})

test('indices diverge from 100 and keep below-average, average and missing distinct', () => {
  assert.equal(leagueComparison(null), null)
  assert.equal(leagueComparison(100).distance, 0)
  assert.equal(leagueComparison(100).label, 'League average')
  assert.deepEqual(leagueComparison(0), { direction: -1, distance: 50, label: 'Below average' })
  assert.deepEqual(leagueComparison(130), leagueComparison(70, true))
  assert.deepEqual(leagueComparison(80), leagueComparison(120, true))
  assert.equal(leagueComparison(305).distance, 50)
  assert.equal(leagueComparison(-20).distance, 50)
})
