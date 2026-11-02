import assert from 'node:assert/strict'
import test from 'node:test'
import { formatStat } from '../src/services/player-stats.js'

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
