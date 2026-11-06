import test from 'node:test'
import assert from 'node:assert/strict'
import { createGamePreviewSlate } from '../src/services/game-preview.js'
import {
  gameAccessibilityLabel,
  gameScore,
  gameStatusLabel,
  gameWinner,
} from '../src/services/game-display.js'

const now = new Date('2026-11-05T01:30:00Z')

test('demo slate refreshes its Eastern date and sync times while preserving game identity', () => {
  const slate = createGamePreviewSlate(now)
  const tomorrow = createGamePreviewSlate(new Date('2026-11-05T05:01:00Z'))
  assert.equal(slate.date, '2026-11-04')
  assert.equal(tomorrow.date, '2026-11-05')
  assert.equal(slate.last_synced_at, now.toISOString())
  assert.equal(slate.freshness, 'fresh')
  assert.equal(slate.games.length, 8)
  assert.equal(new Set(slate.games.map((game) => game.id)).size, 8)
  assert.equal(new Set(slate.games.map((game) => game.mlb_id)).size, 8)
  for (const [index, game] of slate.games.entries()) {
    assert.equal(game.id, tomorrow.games[index].id)
    assert.equal(game.game_date, slate.date)
    assert.equal(game.synced_at, slate.last_synced_at)
    assert.equal(game.season, 2026)
    assert.equal(game.game_type, 'R')
    assert.equal(game.scheduled_innings, 9)
    assert.ok(Number.isFinite(Date.parse(game.start_time)))
    assert.notEqual(game.home_team.id, game.away_team.id)
    for (const team of [game.home_team, game.away_team]) {
      assert.match(team.id, /^[0-9a-f-]{36}$/)
      assert.match(team.logo_url, /^https:\/\/www\.mlbstatic\.com\/team-logos\/\d+\.svg$/)
    }
  }
})

test('demo game states preserve MLB score, inning, and runner semantics', () => {
  const { games } = createGamePreviewSlate(now)
  const live = games.find((game) => game.away_team.abbreviation === 'NYY')
  assert.equal(gameStatusLabel(live), 'Top 7')
  assert.match(gameAccessibilityLabel(live), /Runners on first and third/)
  const scoreless = games.find((game) => game.home_team.abbreviation === 'SD')
  assert.equal(gameScore(scoreless, 'home'), 0)
  assert.match(gameAccessibilityLabel(scoreless), /Bases empty/)
  const breakGame = games.find((game) => game.inning_half === 'Middle')
  assert.equal(gameStatusLabel(breakGame), 'Mid 6')
  assert.equal(breakGame.outs, 3)
  assert.equal(breakGame.first_occupied, null)
  assert.doesNotMatch(gameAccessibilityLabel(breakGame), /Runners|Bases empty/)
  for (const game of games.filter((game) => game.status !== 'live')) {
    for (const field of [
      'inning_half',
      'outs',
      'first_occupied',
      'second_occupied',
      'third_occupied',
    ]) {
      assert.equal(game[field], null)
    }
    if (game.status === 'scheduled' || game.status === 'postponed') {
      assert.equal(gameScore(game, 'home'), '—')
      assert.equal(game.home_score, null)
      assert.equal(game.away_score, null)
      assert.equal(game.inning, null)
    }
  }
  const extraInnings = games.find((game) => game.inning === 11)
  assert.equal(gameStatusLabel(extraInnings), 'Final / 11')
  assert.equal(gameWinner(extraInnings, 'away'), true)
  const doubleheader = games.filter((game) => game.doubleheader === 'Y')
  assert.deepEqual(
    doubleheader.map((game) => game.game_number),
    [1, 2],
  )
  assert.equal(doubleheader[0].away_team.id, doubleheader[1].away_team.id)
  assert.match(gameAccessibilityLabel(doubleheader[1]), /Game 2/)
})

test('editing a returned preview never contaminates later refreshes', () => {
  const slate = createGamePreviewSlate(now)
  slate.games[0].home_team.name = 'Edited'
  slate.games[0].home_score = 99
  const refreshed = createGamePreviewSlate(now)
  assert.equal(refreshed.games[0].home_team.name, 'Red Sox')
  assert.equal(refreshed.games[0].home_score, 4)
})

test('preview requires development mode and an explicit opt-in, otherwise using the real API', async (context) => {
  const previousDev = globalThis.__DEV__
  const previousFlag = process.env.EXPO_PUBLIC_GAMES_PREVIEW
  context.after(() => {
    if (previousDev === undefined) delete globalThis.__DEV__
    else globalThis.__DEV__ = previousDev
    if (previousFlag === undefined) delete process.env.EXPO_PUBLIC_GAMES_PREVIEW
    else process.env.EXPO_PUBLIC_GAMES_PREVIEW = previousFlag
  })
  for (const [index, [development, flag, enabled]] of [
    [true, '1', true],
    [true, '0', false],
    [false, '1', false],
    [undefined, '1', false],
  ].entries()) {
    globalThis.__DEV__ = development
    process.env.EXPO_PUBLIC_GAMES_PREVIEW = flag
    const {
      default: client,
      gamesAPI,
      gamesPreviewEnabled,
    } = await import(`../src/services/api.js?preview-case=${index}`)
    const realSlate = { games: [], date: '2026-11-04' }
    const get = context.mock.method(client, 'get', async () => ({ data: realSlate }))
    const request = new AbortController()
    const result = await gamesAPI.getSlate('2026-11-04', request.signal)
    assert.equal(gamesPreviewEnabled, enabled)
    if (enabled) {
      assert.equal(get.mock.callCount(), 0)
      assert.equal(result.data.games.length, 8)
      assert.equal(result.data.games[0].away_team.mainColor, '#132448')
    } else {
      assert.deepEqual(result.data, realSlate)
      assert.deepEqual(get.mock.calls[0].arguments, [
        '/games',
        {
          params: { date: '2026-11-04' },
          signal: request.signal,
          timeout: 15000,
        },
      ])
    }
  }
})
