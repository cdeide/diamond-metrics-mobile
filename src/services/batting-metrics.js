import { formatStat } from './player-stats.js'

export const groups = {
  Key: [
    'G',
    'PA',
    'AB',
    'R',
    'H',
    '2B',
    '3B',
    'HR',
    'RBI',
    'SB',
    'CS',
    'BB',
    'SO',
    'AVG',
    'OBP',
    'SLG',
    'OPS',
    'OPS+',
    'TB',
    'GIDP',
    'HBP',
    'SH',
    'SF',
    'IBB',
    'MLB WAR',
    'bWAR',
  ],
  Line: ['AVG', 'OBP', 'SLG', 'OPS', 'OPS+', 'ISO'],
  Totals: ['G', 'PA', 'AB', 'R', 'H', 'HR', 'RBI', 'SB', 'CS'],
  Power: ['1B', '2B', '3B', 'HR', 'XBH', 'TB', 'ISO'],
  Plate: ['BB', 'IBB', 'SO', 'HBP', 'SF', 'SH', 'GIDP', 'BB/SO'],
  Value: ['OPS+', 'wRC+', 'wOBA', 'wRC', 'wRAA', 'WAA', 'MLB WAR', 'bWAR'],
}
export const sections = [
  ['Batting line', ['AVG', 'OBP', 'SLG', 'OPS']],
  ['Season totals', ['G', 'PA', 'AB', 'H'], ['R', 'RBI', 'SB', 'CS']],
  ['Hits and power', ['1B', '2B', '3B', 'HR'], ['XBH', 'TB', 'ISO', 'BABIP']],
  ['Plate outcomes', ['BB', 'IBB', 'SO', 'BB/SO'], ['HBP', 'SF', 'SH', 'GIDP']],
  ['Run production', ['OPS+', 'wRC+', 'wOBA', 'wRC']],
  ['Player value', ['wRAA', 'WAA', 'MLB WAR', 'bWAR']],
]

export const definitions = {
  wRC: [
    'Weighted runs created',
    'An estimate of how many runs a hitter produced from his batting outcomes.',
  ],
  'BB/SO': [
    'Walks per strikeout',
    'Walks divided by strikeouts. A ratio of 0.50 means one walk for every two strikeouts.',
  ],
  AVG: ['Batting average', 'Hits per at-bat. A .300 average means 30 hits in 100 at-bats.'],
  OBP: ['On-base percentage', 'How often a hitter reaches base by a hit, walk or hit-by-pitch.'],
  SLG: [
    'Slugging percentage',
    'Total bases per at-bat. A double counts twice as much as a single.',
  ],
  OPS: [
    'On-base plus slugging',
    'Combines how often a hitter gets on base with how many bases he gains on hits.',
  ],
  ISO: [
    'Isolated power',
    'Extra bases per at-bat. Singles add nothing, doubles add one and homers add three.',
  ],
  'OPS+': [
    'Adjusted OPS',
    'OPS adjusted for ballpark and league. A score of 100 is league average. Higher is better.',
  ],
  'wRC+': [
    'Weighted runs created plus',
    'Run production per plate appearance, adjusted for park and league. A 120 is 20% above average.',
  ],
  wOBA: [
    'Weighted on-base average',
    'Credits each way of getting on base by how much it typically helps a team score.',
  ],
  BABIP: [
    'Batting average on balls in play',
    'How often a ball in play becomes a hit. Home runs and strikeouts are excluded.',
  ],
  wRAA: [
    'Weighted runs above average',
    'Batting runs gained or lost relative to a league-average hitter with the same playing time.',
  ],
  'MLB WAR': [
    'MLB wins above replacement',
    'MLB’s estimate of wins added over a replacement player, including hitting, running and fielding.',
  ],
  bWAR: [
    'Baseball Reference WAR',
    'Baseball Reference’s estimate of wins added over a replacement player. Its method differs from MLB’s.',
  ],
  WAA: [
    'Wins above average',
    'Baseball Reference’s estimate of wins added compared with an average player.',
  ],
  G: ['Games played', 'Regular-season games in which the player appeared.'],
  PA: [
    'Plate appearances',
    'Completed turns at bat, including walks, sacrifices and hit-by-pitches.',
  ],
  AB: ['At-bats', 'Official at-bats exclude walks, sacrifices, hit-by-pitches and interference.'],
  H: ['Hits', 'All singles, doubles, triples and home runs.'],
  R: ['Runs scored', 'Times the player crossed home plate to score a run.'],
  HR: ['Home runs', 'Hits on which the batter scores without help from an error.'],
  RBI: [
    'Runs batted in',
    'Runs credited to the batter for helping a runner score, including himself on a home run.',
  ],
  SB: ['Stolen bases', 'Bases taken by a runner on a successful steal.'],
  CS: ['Caught stealing', 'Times a runner was put out attempting to steal a base.'],
  '1B': ['Singles', 'Hits worth one base.'],
  '2B': ['Doubles', 'Hits worth two bases.'],
  '3B': ['Triples', 'Hits worth three bases.'],
  XBH: ['Extra-base hits', 'Doubles, triples and home runs combined.'],
  TB: ['Total bases', 'Bases earned on hits. A home run counts as four.'],
  BB: ['Walks', 'Trips to first base on balls, including intentional walks.'],
  IBB: ['Intentional walks', 'Walks deliberately issued by the opposing team.'],
  SO: ['Strikeouts', 'Plate appearances that ended in a third strike.'],
  HBP: ['Hit by pitch', 'Times the batter was awarded first base after a pitch hit him.'],
  SF: ['Sacrifice flies', 'Fly balls credited with bringing a runner home at the cost of an out.'],
  SH: ['Sacrifice bunts', 'Bunts credited with advancing a runner at the cost of an out.'],
  GIDP: ['Grounded into double play', 'Ground balls charged to the batter as a double play.'],
}

export function metricsFor(group, mode) {
  const columns = groups[group]
  if (mode === 'Table' || group !== 'Key') return columns
  const first = ['AVG', 'OBP', 'SLG', 'OPS', 'HR', 'RBI', 'SB', 'OPS+']
  return [...first, ...columns.filter((key) => !first.includes(key))]
}

function precision(key) {
  if (['AVG', 'OBP', 'SLG', 'OPS', 'ISO', 'wOBA', 'BABIP'].includes(key)) return 3
  if (key === 'BB/SO') return 2
  if (['MLB WAR', 'bWAR', 'WAA', 'wRAA', 'wRC'].includes(key)) return 1
  return 0
}

export function display(key, value) {
  return formatStat(value, precision(key))
}

// Compare at the displayed precision, including ratios and fractional wins.
export function difference(key, current, baseline) {
  if (current == null || baseline == null) return null
  const digits = precision(key)
  return Number(
    (Number(current.toFixed(digits)) - Number(baseline.toFixed(digits))).toFixed(digits),
  )
}

export function change(key, current, baseline) {
  const delta = difference(key, current, baseline)
  if (delta == null) return '—'
  if (delta === 0) return display(key, 0)
  return (delta > 0 ? '+' : '−') + display(key, Math.abs(delta))
}

export function relativeToLeague(value) {
  if (value == null) return 'League comparison unavailable'
  if (value === 100) return 'MLB average'
  return Math.abs(value - 100) + '% ' + (value > 100 ? 'above' : 'below') + ' MLB average'
}
