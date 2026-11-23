// Standard team identity colors, checked 2026-11-05.
// Current digital logo colors: https://www.mlbstatic.com/team-logos/{mlbId}.svg
// Supporting colors absent from those logos: https://teamcolorcodes.com/mlb-color-codes/
// Rockies purple: https://teampalettes.com/team/colorado-rockies
// mainColor/secondaryColor are app display priorities, not uniform/City Connect palettes.
function palette(mlbId, name, mainColor, secondaryColor) {
  return Object.freeze({ mlbId, name, mainColor, secondaryColor })
}

export const MLB_TEAM_COLORS = Object.freeze({
  ARI: palette(109, 'Arizona Diamondbacks', '#AA182C', '#3EC1CC'),
  ATL: palette(144, 'Atlanta Braves', '#13274F', '#CE1141'),
  ATH: palette(133, 'Athletics', '#003831', '#EFB21E'),
  BAL: palette(110, 'Baltimore Orioles', '#DF4601', '#000000'),
  BOS: palette(111, 'Boston Red Sox', '#BD3039', '#0D2B56'),
  CHC: palette(112, 'Chicago Cubs', '#0E3386', '#CC3433'),
  CWS: palette(145, 'Chicago White Sox', '#27251F', '#C4CED4'),
  CIN: palette(113, 'Cincinnati Reds', '#C6011F', '#000000'),
  CLE: palette(114, 'Cleveland Guardians', '#002B5C', '#E31937'),
  COL: palette(115, 'Colorado Rockies', '#33006F', '#C4CED4'),
  DET: palette(116, 'Detroit Tigers', '#0C2C56', '#FA4616'),
  HOU: palette(117, 'Houston Astros', '#002D62', '#EB6E1F'),
  KC: palette(118, 'Kansas City Royals', '#004687', '#BD9B60'),
  LAA: palette(108, 'Los Angeles Angels', '#BA0021', '#003263'),
  LAD: palette(119, 'Los Angeles Dodgers', '#005A9C', '#EF3E42'),
  MIA: palette(146, 'Miami Marlins', '#00A3E0', '#EF3340'),
  MIL: palette(158, 'Milwaukee Brewers', '#12284B', '#FFC52F'),
  MIN: palette(142, 'Minnesota Twins', '#091F40', '#E31E34'),
  NYM: palette(121, 'New York Mets', '#002D72', '#FF5910'),
  NYY: palette(147, 'New York Yankees', '#132448', '#C4CED3'),
  PHI: palette(143, 'Philadelphia Phillies', '#E81828', '#002D72'),
  PIT: palette(134, 'Pittsburgh Pirates', '#27251F', '#FFCE34'),
  SD: palette(135, 'San Diego Padres', '#2F241C', '#FFC425'),
  SF: palette(137, 'San Francisco Giants', '#FD5A1E', '#27251F'),
  SEA: palette(136, 'Seattle Mariners', '#0C2C56', '#005C5C'),
  STL: palette(138, 'St. Louis Cardinals', '#BE0A14', '#0C2340'),
  TB: palette(139, 'Tampa Bay Rays', '#092C5C', '#8FBCE6'),
  TEX: palette(140, 'Texas Rangers', '#003278', '#C0111F'),
  TOR: palette(141, 'Toronto Blue Jays', '#134A8E', '#1D2D5C'),
  WSH: palette(120, 'Washington Nationals', '#AB0003', '#14225A'),
})

const aliases = {
  AZ: 'ARI',
  CHW: 'CWS',
  KCR: 'KC',
  SDP: 'SD',
  SFG: 'SF',
  TBR: 'TB',
  WAS: 'WSH',
  WSN: 'WSH',
  OAK: 'ATH',
}
const colorsByMlbId = Object.fromEntries(
  Object.values(MLB_TEAM_COLORS).map((colors) => [colors.mlbId, colors]),
)
const unknownColors = Object.freeze({ mainColor: null, secondaryColor: null })

export function getTeamColors(team) {
  const abbreviation = team?.abbreviation?.trim().toUpperCase()
  // Never treat our local UUID as an MLB provider ID.
  return (
    colorsByMlbId[team?.mlb_id] ??
    MLB_TEAM_COLORS[aliases[abbreviation] ?? abbreviation] ??
    unknownColors
  )
}

export function teamDisplayName(team) {
  return getTeamColors(team).name ?? [team.city, team.name].filter(Boolean).join(' ')
}

export function withTeamColors(team) {
  if (team == null) return team
  const { mainColor, secondaryColor } = getTeamColors(team)
  return { ...team, mainColor, secondaryColor }
}

export function withGameTeamColors(slate) {
  return {
    ...slate,
    games: slate.games.map((game) => ({
      ...game,
      home_team: withTeamColors(game.home_team),
      away_team: withTeamColors(game.away_team),
    })),
  }
}
