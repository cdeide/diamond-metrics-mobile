import assert from 'node:assert/strict'
import test from 'node:test'
import { formatStat, referenceMetrics, statGroups } from '../src/services/player-stats.js'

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

test('supplemental profile cards require attribution and a value for the selected role', () => {
  const stats = {
    war: 4.2,
    bwar: 3.1,
    waa: -0.3,
    outfield_arm_runs: 0,
    good_play_runs: -1,
    catcher_runs: null,
  }
  assert.deepEqual(referenceMetrics(stats, 'batting'), [])
  stats.component_stat_source = { source: 'Baseball-Reference', release_date: '2026-05-02' }
  assert.deepEqual(
    referenceMetrics(stats, 'batting').map(([key]) => key),
    ['waa', 'bwar', 'outfield_arm_runs', 'good_play_runs'],
  )
  assert.deepEqual(
    referenceMetrics(stats, 'pitching').map(([key]) => key),
    ['waa', 'bwar'],
  )
  assert.equal(statGroups.batting.featured.find(([key]) => key === 'war')[1], 'WAR')
  assert.equal(referenceMetrics(stats, 'batting').find(([key]) => key === 'bwar')[1], 'bWAR')
  stats.catcher_runs = 0
  assert.ok(referenceMetrics(stats, 'batting').some(([key]) => key === 'catcher_runs'))
  assert.deepEqual(referenceMetrics(null, 'pitching'), [])
})
