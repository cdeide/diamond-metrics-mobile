import assert from 'node:assert/strict'
import test from 'node:test'
import { offenseLine, scoutingCards, pitchBreakdown } from '../src/services/player-offense.js'

function values(card, label) {
  return Object.fromEntries(card.rows.find((row) => row.label === label).values)
}

test('offense keeps zero rates and missing OPS+ distinct, even with a snapshot', () => {
  const snapshot = {
    stats: {
      mlb: { season: { avg: 0.23, obp: 0.35, slg: 0.44 }, sabermetrics: { wRcPlus: 99.8 } },
      baseball_reference: { ops_plus: 123 },
    },
  }
  const profile = { batting: { batting_average: 0, ops_plus: null }, snapshot }
  const line = offenseLine(profile)
  const [basic] = scoutingCards(profile)
  assert.equal(basic.rows[0].label, 'Batting line')
  assert.deepEqual(Object.fromEntries(basic.rows[0].values), {
    AVG: '.000',
    OBP: '.350',
    SLG: '.440',
    OPS: null,
    ISO: null,
  })
  assert.equal(line.avg, 0)
  assert.equal(line.obp, 0.35)
  assert.equal(line.slg, 0.44)
  assert.equal(line.wrc_plus, 100)
  assert.equal(line.ops_plus, null)
  assert.equal(offenseLine({ snapshot }).ops_plus, 123)
})

test('an older line exposes only populated cards and separately attributed wins', () => {
  const source = { source: 'Baseball-Reference', release_date: '2025-11-01' }
  const cards = scoutingCards({
    batting: {
      at_bats: 23,
      war: 2.4,
      bwar: 1.9,
      waa: 0,
      component_stat_source: source,
      stolen_bases: 0,
      caught_stealing: 0,
    },
  })
  assert.deepEqual(
    cards.map((card) => card.id),
    ['basic', 'running'],
  )
  const [basic, running] = cards
  assert.equal(basic.rows[0].label, 'Batting line')
  assert.deepEqual(Object.fromEntries(basic.rows[0].values), {
    AVG: null,
    OBP: null,
    SLG: null,
    OPS: null,
    ISO: null,
  })
  assert.deepEqual(values(basic, 'Player value'), { 'MLB WAR': '2.4', WAA: '0.0', bWAR: '1.9' })
  assert.deepEqual(basic.rows.find((row) => row.label === 'Player value').credit, {
    label: 'WAA, bWAR',
    source,
  })
  assert.deepEqual(values(running, 'Stealing bases'), { SB: 0, CS: 0, Attempts: 0, Success: null })
})

test('snapshot scouting cards distinguish percent fields from fractional rates', () => {
  const cards = scoutingCards({
    snapshot: {
      stats: {
        mlb: { season: { plateAppearances: 20 } },
        savant: {
          batting: { oz_swing_percent: 27.1, whiff_percent: 0 },
          contact: { avg_hit_speed: 90.5 },
          spray: { pull_rate: 0.35 },
          advance: { rate_safe: 0.76 },
        },
      },
    },
  })
  assert.deepEqual(
    cards.map((card) => card.title),
    ['Basic Stats', 'Plate Discipline', 'Batted Ball', 'Baserunning'],
  )
  const [, discipline, contact, running] = cards
  assert.deepEqual(values(discipline, 'Swing decisions'), {
    Swing: null,
    Chase: '27.1%',
    Whiff: '0.0%',
  })
  assert.equal(values(contact, 'Spray direction').Pull, '35.0%')
  assert.equal(values(contact, 'Contact quality')['Avg EV'], '90.5 mph')
  assert.equal(values(running, 'Taking extra bases').Advance, '76.0%')
})

test('pitch types count every pitch and credit hits only to the final pitch', () => {
  assert.deepEqual(pitchBreakdown([]), [])
  assert.deepEqual(
    pitchBreakdown([
      { pitch_type: 'FF', ends_pa: false, pa_result: 'home_run' },
      { pitch_type: 'FC', ends_pa: true, is_in_play: true, pa_result: 'home_run' },
      { pitch_type: 'FC', ends_pa: true, is_in_play: true, pa_result: 'double' },
      { pitch_type: 'FC', ends_pa: true, pa_result: 'strikeout' },
    ]),
    [
      { type: 'Cutter', seen: 3, inPlay: 2, hits: 2, homers: 1 },
      { type: 'Four-seam', seen: 1, inPlay: 0, hits: 0, homers: 0 },
    ],
  )
})
