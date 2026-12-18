export function formatStat(value, digits) {
  if (value == null) return '—'
  if (digits == null) return String(value)

  const formatted = Number(value).toFixed(digits)
  return formatted.replace(/^0\./, digits === 3 ? '.' : '0.')
}

export const mlbWar = ['war', 'MLB WAR', 'MLB wins above replacement', 1]

const referenceWins = [
  ['waa', 'WAA', 'Wins above average', 1],
  ['bwar', 'bWAR', 'Baseball-Reference wins above replacement', 1],
]

const referenceDefense = [
  ['outfield_arm_runs', 'rARM', 'Outfield arm runs'],
  [
    'catcher_runs',
    'rCATCH',
    'Catcher runs from earned-run prevention and controlling the running game',
  ],
  ['good_play_runs', 'rGFP', 'Good-play runs across non-pitcher positions'],
]

export function referenceMetrics(stats, section) {
  if (!stats?.component_stat_source) return []
  const metrics = section === 'defense' ? referenceDefense : referenceWins
  return metrics.filter(([key]) => stats[key] != null)
}

export const statGroups = {
  pitching: {
    seasonLine: [
      ['era', 'ERA', 'Earned run average', 2],
      ['whip', 'WHIP', 'Walks and hits per inning pitched', 2],
      ['strikeouts', 'K', 'Strikeouts'],
      ['innings_pitched', 'IP', 'Innings pitched; .1 and .2 represent outs', 1],
    ],
    standard: [
      ['games_played', 'G', 'Games played'],
      ['games_started', 'GS', 'Games started'],
      ['wins', 'W', 'Wins'],
      ['losses', 'L', 'Losses'],
      ['saves', 'SV', 'Saves'],
      ['hits_allowed', 'H', 'Hits allowed'],
      ['runs_allowed', 'R', 'Runs allowed'],
      ['earned_runs', 'ER', 'Earned runs'],
      ['walks', 'BB', 'Walks'],
      ['home_runs_allowed', 'HR', 'Home runs allowed'],
    ],
    advanced: [
      ['fip', 'FIP', 'Fielding independent pitching', 2],
      ['xfip', 'xFIP', 'Expected fielding independent pitching', 2],
      ['ra9_war', 'RA9-WAR', 'Wins above replacement based on runs allowed', 1],
      ['k_per_9', 'K/9', 'Strikeouts per nine innings', 2],
      ['bb_per_9', 'BB/9', 'Walks per nine innings', 2],
      ['k_bb_ratio', 'K/BB', 'Strikeout-to-walk ratio', 2],
      ['babip', 'BABIP', 'Batting average on balls in play', 3],
    ],
  },
}

// Plus indices reward higher values. Minus indices reward lower values.
export const comparisonMetrics = {
  batting: [
    {
      key: 'wrc_plus',
      label: 'wRC+',
      raw: ['wrc', 'wRC', 1],
      description: 'Run creation per plate appearance, adjusted for league and park.',
    },
    {
      key: 'ops_plus',
      label: 'OPS+',
      raw: ['ops', 'OPS', 3],
      description: 'On-base plus slugging, adjusted for league and park.',
    },
  ],
  pitching: [
    {
      key: 'era_plus',
      label: 'ERA+',
      raw: ['era', 'ERA', 2],
      description: 'Earned run average adjusted for league and park. Higher is better.',
    },
    {
      key: 'fip_minus',
      label: 'FIP−',
      lowerIsBetter: true,
      digits: 1,
      raw: ['fip', 'FIP', 2],
      description: 'Fielding independent pitching relative to the league. Lower is better.',
    },
    {
      key: 'era_minus',
      label: 'ERA−',
      lowerIsBetter: true,
      digits: 1,
      raw: ['era', 'ERA', 2],
      description: 'Earned run average relative to the league. Lower is better.',
    },
  ],
}

export function leagueComparison(value, lowerIsBetter = false) {
  if (!Number.isFinite(value)) return null
  const difference = (value - 100) * (lowerIsBetter ? -1 : 1)
  const distance = Math.min(Math.abs(difference), 100) / 2
  const direction = Math.sign(difference)
  const label = direction > 0 ? 'Above average' : direction < 0 ? 'Below average' : 'League average'
  return { direction, distance, label }
}
