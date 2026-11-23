import test from 'node:test'
import assert from 'node:assert/strict'
import {
  MLB_TEAM_COLORS,
  getTeamColors,
  teamDisplayName,
  withTeamColors,
  withGameTeamColors,
} from '../src/constants/team-colors.js'
import api, { teamsAPI, gamesAPI } from '../src/services/api.js'
import { createGamePreviewSlate } from '../src/services/game-preview.js'
import { gameBattingSide, gameWinner } from '../src/services/game-display.js'
import { createAppTheme } from '../src/theme/tokens.js'
import {
  contrastRatio,
  teamColorBackdrop,
  teamHighlightColor,
} from '../src/theme/color-contrast.js'

test('brand score colors retain readable contrast on both card themes', () => {
  for (const team of Object.values(MLB_TEAM_COLORS)) {
    for (const dark of [true, false]) {
      const surface = dark ? '#1F1F23' : '#FFFFFF'
      const color = teamHighlightColor(team, dark)
      assert.equal(color, dark ? team.secondaryColor : team.mainColor)
      const backing = teamColorBackdrop(color, surface)
      assert.equal(backing === 'transparent', contrastRatio(color, surface) >= 4.5)
      assert.ok(contrastRatio(color, backing === 'transparent' ? surface : backing) >= 4.5)
    }
  }
  assert.equal(teamColorBackdrop('#132448', '#FFFFFF'), 'transparent')
  assert.equal(teamColorBackdrop('#132448', '#1F1F23'), '#FFFFFF')
  assert.equal(teamColorBackdrop(null, '#FFFFFF'), 'transparent')
  assert.equal(
    teamColorBackdrop(teamHighlightColor(MLB_TEAM_COLORS.NYY, true), '#1F1F23'),
    'transparent',
  )
  assert.equal(
    teamColorBackdrop(teamHighlightColor(MLB_TEAM_COLORS.BOS, true), '#1F1F23'),
    '#FFFFFF',
  )
  assert.equal(teamHighlightColor(null, true), null)
  assert.equal(teamHighlightColor({}, false), null)
})

test('bold winning scores avoid unnecessary patches while preserving low-contrast fallbacks', () => {
  const dark = createAppTheme('dark')
  for (const team of [MLB_TEAM_COLORS.DET, MLB_TEAM_COLORS.HOU]) {
    assert.equal(teamColorBackdrop(team.secondaryColor, dark.colors.winnerRow, 2), 'transparent')
  }
  assert.equal(
    teamColorBackdrop(MLB_TEAM_COLORS.BOS.secondaryColor, dark.colors.winnerRow, 2),
    '#FFFFFF',
  )
  for (const mode of ['light', 'dark']) {
    const theme = createAppTheme(mode)
    for (const team of Object.values(MLB_TEAM_COLORS)) {
      const color = teamHighlightColor(team, theme.dark)
      const backing = teamColorBackdrop(color, theme.colors.winnerRow, 2)
      assert.equal(backing === 'transparent', contrastRatio(color, theme.colors.winnerRow) >= 2)
      assert.ok(
        contrastRatio(color, backing === 'transparent' ? theme.colors.winnerRow : backing) >= 2,
      )
    }
  }
})

test('all 30 MLB clubs have two valid colors and unique provider IDs', () => {
  const palettes = Object.values(MLB_TEAM_COLORS)
  assert.equal(palettes.length, 30)
  assert.equal(new Set(palettes.map((team) => team.mlbId)).size, 30)
  for (const team of palettes) {
    assert.match(team.mainColor, /^#[A-F0-9]{6}$/)
    assert.match(team.secondaryColor, /^#[A-F0-9]{6}$/)
  }
})

test('provider identity takes precedence, aliases resolve, and unknown teams stay neutral', () => {
  assert.equal(getTeamColors({ mlb_id: 147, abbreviation: 'BOS' }), MLB_TEAM_COLORS.NYY)
  for (const [alias, canonical] of Object.entries({
    OAK: 'ATH',
    CHW: 'CWS',
    AZ: 'ARI',
    WSN: 'WSH',
    KCR: 'KC',
    SDP: 'SD',
    SFG: 'SF',
    TBR: 'TB',
  })) {
    assert.equal(
      getTeamColors({ abbreviation: ` ${alias.toLowerCase()} ` }),
      MLB_TEAM_COLORS[canonical],
    )
  }
  assert.equal(getTeamColors({ id: 147 }).mainColor, null)
  assert.equal(getTeamColors({ abbreviation: 'UNKNOWN' }).mainColor, null)
  assert.equal(withTeamColors(null), null)
  const original = Object.freeze({ id: 'local-uuid', abbreviation: 'BOS' })
  assert.deepEqual(withTeamColors(original), {
    ...original,
    mainColor: '#BD3039',
    secondaryColor: '#0D2B56',
  })
})

test('team list, details and game API responses expose reusable colors without changing metadata', async (context) => {
  const team = { id: 'local-uuid', abbreviation: 'NYY' }
  const slate = createGamePreviewSlate()
  context.mock.method(api, 'get', async (url) => ({
    status: 200,
    data: url === '/teams/' ? [team] : url === '/games' ? slate : team,
  }))
  assert.equal((await teamsAPI.getAll()).data[0].mainColor, '#132448')
  assert.equal((await teamsAPI.getById(team.id)).data.secondaryColor, '#C4CED3')
  const response = await gamesAPI.getSlate('2026-11-05')
  assert.equal(response.status, 200)
  assert.equal(response.data.games[0].away_team.mainColor, '#132448')
  assert.equal(slate.games[0].away_team.mainColor, undefined)
})

test('preview and persisted slates share batting and winning team color semantics', () => {
  const slate = withGameTeamColors(createGamePreviewSlate())
  const game = slate.games[0]
  assert.equal(game[`${gameBattingSide(game)}_team`].mainColor, MLB_TEAM_COLORS.NYY.mainColor)
  const bottom = { ...game, inning_half: 'Bottom' }
  assert.equal(bottom[`${gameBattingSide(bottom)}_team`].mainColor, MLB_TEAM_COLORS.BOS.mainColor)
  for (const inning_half of ['Middle', 'End', null])
    assert.equal(gameBattingSide({ ...game, inning_half }), null)
  const final = { ...game, status: 'final', away_score: 5, home_score: 2 }
  assert.equal(gameWinner(final, 'away'), true)
  assert.equal(final.away_team.mainColor, MLB_TEAM_COLORS.NYY.mainColor)
  assert.equal(gameWinner({ ...final, home_score: 5 }, 'away'), false)
})

test('favorite team labels use the club identity and preserve unknown team names', () => {
  assert.equal(
    teamDisplayName({ abbreviation: 'TBR', city: 'St. Petersburg', name: 'Rays' }),
    'Tampa Bay Rays',
  )
  assert.equal(
    teamDisplayName({ mlb_id: 108, city: 'Anaheim', name: 'Angels' }),
    'Los Angeles Angels',
  )
  assert.equal(teamDisplayName({ city: 'Durham', name: 'Bulls' }), 'Durham Bulls')
})
