import test from 'node:test'
import assert from 'node:assert/strict'
import api, { battingStatsAPI } from '../src/services/api.js'
import { basicValues } from '../src/services/player-offense.js'
import {
  battingHistory,
  combinedStats,
  comparisonSeason,
  comparisonNote,
} from '../src/services/batting-history.js'
import {
  display,
  change,
  relativeToLeague,
  definitions,
  groups,
  sections,
  metricsFor,
} from '../src/services/batting-metrics.js'

test('one cancellable history read uses the local player ID and preserves failures for retry', async (t) => {
  const { signal } = new AbortController()
  const get = t.mock.method(api, 'get', async () => ({ data: [] }))
  get.mock.mockImplementationOnce(async () => {
    throw new Error('unavailable')
  })
  await assert.rejects(battingStatsAPI.history('local-id', signal), /unavailable/)
  const result = await battingStatsAPI.history('local-id', signal)
  assert.deepEqual(result.data, [])
  assert.equal(get.mock.calls[1].arguments[0], '/batting-stats/player/local-id/history')
  assert.equal(get.mock.calls[1].arguments[1].signal, signal)
})

test('opening season survives an unavailable history or line and is reconciled once when loaded', () => {
  const profile = {
    season: 2025,
    team: { abbreviation: 'CHC' },
    snapshot: {
      season: 2025,
      snapshot_date: '2025-12-03',
      stats: {
        mlb_season_team_ids: [136],
        mlb: { season: { avg: 0.267, homeRuns: 0, plateAppearances: 42, stolenBases: 0 } },
      },
    },
  }
  const [opening] = battingHistory(profile, [])
  assert.equal(opening.stats.HR, 0)
  assert.equal(opening.stats.PA, 42)
  assert.equal(opening.date, '2025-12-03')
  assert.equal(opening.team, 'SEA')
  const source = { source: 'Baseball-Reference', release_date: '2025-12-01' }
  const rows = battingHistory(profile, [
    { season: 2023, war: 3, bwar: 4 },
    { season: 2025, home_runs: 8, component_stat_source: source, bwar: 0, war: 1.7 },
    { season: 2026, mlb_season_team_ids: [112, 136] },
  ])
  assert.deepEqual(
    rows.map((row) => row.year),
    [2026, 2025, 2023],
  )
  assert.equal(rows[0].team, '2 Tms')
  assert.equal(rows[2].team, undefined)
  assert.equal(rows[1].stats.HR, 8)
  assert.equal(rows[1].stats.SB, 0)
  assert.equal(rows[1].stats['MLB WAR'], 1.7)
  assert.equal(rows[1].stats.bWAR, 0)
  assert.equal(rows[1].batting.component_stat_source.release_date, source.release_date)
  assert.equal(rows[2].stats.bWAR, null)
  assert.equal(rows[2].stats['MLB WAR'], 3)
})

test('power and plate results require real inputs and preserve recorded zeroes', () => {
  const line = {
    hits: 15,
    home_runs: 1,
    doubles: 3,
    triples: 0,
    walks: 0,
    strikeouts: 6,
    hit_by_pitch: 0,
  }
  const stats = basicValues({ batting: line })
  assert.deepEqual([stats['1B'], stats.XBH, stats.TB, stats['BB/SO'], stats.HBP], [11, 4, 21, 0, 0])
  const partial = basicValues({ batting: { ...line, triples: null, strikeouts: 0 } })
  for (const metric of ['TB', '1B', 'XBH', 'BB/SO', 'SF'])
    assert.equal(display(metric, partial[metric]), '—')
  assert.equal(display('AVG', 0), '.000')
  assert.equal(display('OPS', 1.106), '1.106')
  assert.equal(display('MLB WAR', 0), '0.0')
})

test('combined line weights rates by opportunity and never sums a partially missing metric', () => {
  const first = { H: 2, AB: 5, BB: 0, HBP: 0, TB: 4, HR: 0, SF: 1, SO: 2, bWAR: 2.1 }
  const second = { H: 3, AB: 15, BB: 1, HBP: 0, TB: 5, HR: 0, SF: 0, SO: 1, bWAR: null }
  const rows = [first, second].map((stats) => ({ stats }))
  const total = combinedStats(rows)
  assert.equal(total.H, 5)
  assert.equal(total.HR, 0)
  assert.equal(total.AVG, 0.25)
  assert.equal(total.OBP, 6 / 22)
  assert.equal(total.SLG, 0.45)
  assert.equal(total.OPS, 6 / 22 + 0.45)
  assert.equal(total.BABIP, 5 / 18)
  assert.equal(total.bWAR, null)
  assert.equal(display('OPS+', total['OPS+']), '—')
  assert.equal(combinedStats([rows[0]]), null)
  second.SF = null
  assert.equal(display('OBP', combinedStats(rows).OBP), '—')
})

test('compare prefers the prior available year and supports a distinct custom baseline', () => {
  const rows = [2026, 2025, 2022].map((year) => ({ year }))
  assert.equal(comparisonSeason(rows, 2026).year, 2025)
  assert.equal(comparisonSeason(rows, 2025).year, 2022)
  assert.equal(comparisonSeason(rows, 2022).year, 2025)
  assert.equal(comparisonSeason(rows, 2026, 2022).year, 2022)
  assert.equal(comparisonSeason(rows, 2026, 2026).year, 2025)
  assert.equal(comparisonSeason([rows[0]], 2026), undefined)
  assert.equal(change('OPS', 0.708, 0.798), '−.090')
  assert.equal(change('bWAR', 0, -0.5), '+0.5')
  assert.equal(change('AVG', 0, null), '—')
  assert.equal(change('HR', 0, 0), '0')
  assert.equal(relativeToLeague(100), 'MLB average')
  assert.equal(relativeToLeague(93), '7% below MLB average')
  const a = { year: 2026, stats: { OPS: 0.708 } }
  const b = { year: 2025, stats: { OPS: 0.798 } }
  assert.match(comparisonNote('Line', a, b), /90 fewer OPS points/)
  assert.equal(comparisonNote('Power', a, b), null)
})

test('every displayed metric has a definition and a full breakdown value', () => {
  const keys = sections.flatMap(([, ...lines]) => lines.flat())
  assert.equal(new Set(keys).size, 36)
  const values = basicValues({})
  for (const key of [...Object.values(groups).flat(), ...keys]) {
    assert.ok(definitions[key]?.[1], key)
    assert.ok(Object.hasOwn(values, key), key)
    assert.ok(keys.includes(key))
  }
  assert.deepEqual(metricsFor('Key', 'Table').slice(0, 6), ['G', 'PA', 'AB', 'R', 'H', '2B'])
  assert.deepEqual(metricsFor('Key', 'Trends').slice(0, 4), ['AVG', 'OBP', 'SLG', 'OPS'])
  assert.deepEqual(new Set(metricsFor('Key', 'Compare')), new Set(groups.Key))
})
