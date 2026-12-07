export function formatStat(value, digits) {
  if (value == null) return '—'
  if (digits == null) return String(value)

  const formatted = Number(value).toFixed(digits)
  return formatted.replace(/^0\./, digits === 3 ? '.' : '0.')
}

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

export function referenceMetrics(stats, mode) {
  if (!stats?.component_stat_source) return []
  const metrics = mode === 'batting' ? [...referenceWins, ...referenceDefense] : referenceWins
  return metrics.filter(([key]) => stats[key] != null)
}

export const statGroups = {
  batting: {
    featured: [
      ['batting_average', 'AVG', 'Batting average', 3],
      ['home_runs', 'HR', 'Home runs'],
      ['rbi', 'RBI', 'Runs batted in'],
      ['ops', 'OPS', 'On-base plus slugging', 3],
      ['war', 'WAR', 'Wins above replacement', 1],
    ],
    standard: [
      ['games_played', 'G', 'Games played'],
      ['at_bats', 'AB', 'At bats'],
      ['runs', 'R', 'Runs'],
      ['hits', 'H', 'Hits'],
      ['doubles', '2B', 'Doubles'],
      ['triples', '3B', 'Triples'],
      ['stolen_bases', 'SB', 'Stolen bases'],
      ['caught_stealing', 'CS', 'Caught stealing'],
      ['walks', 'BB', 'Walks'],
      ['strikeouts', 'SO', 'Strikeouts'],
    ],
    advanced: [
      ['on_base_percentage', 'OBP', 'On-base percentage', 3],
      ['slugging_percentage', 'SLG', 'Slugging percentage', 3],
      ['ops_plus', 'OPS+', 'Park-adjusted OPS; 100 is league average'],
      ['wrc_plus', 'wRC+', 'Weighted runs created; 100 is league average'],
      ['woba', 'wOBA', 'Weighted on-base average', 3],
      ['iso', 'ISO', 'Isolated power', 3],
      ['babip', 'BABIP', 'Batting average on balls in play', 3],
    ],
  },
  pitching: {
    featured: [
      ['era', 'ERA', 'Earned run average', 2],
      ['whip', 'WHIP', 'Walks and hits per inning pitched', 2],
      ['strikeouts', 'K', 'Strikeouts'],
      ['innings_pitched', 'IP', 'Innings pitched; .1 and .2 represent outs', 1],
      ['war', 'WAR', 'Wins above replacement', 1],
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
      ['era_plus', 'ERA+', 'Park-adjusted ERA; 100 is league average and higher is better'],
      ['k_per_9', 'K/9', 'Strikeouts per nine innings', 2],
      ['bb_per_9', 'BB/9', 'Walks per nine innings', 2],
      ['k_bb_ratio', 'K/BB', 'Strikeout-to-walk ratio', 2],
      ['babip', 'BABIP', 'Batting average on balls in play', 3],
    ],
  },
}
