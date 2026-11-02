// Opt-in visual fixtures only. Never used by normal API-backed operation.
const team = (id, city, name, abbreviation) => ({ id, city, name, abbreviation, logo_url: null })
const away = team('away', 'New York', 'Yankees', 'NYY')
const home = team('home', 'Boston', 'Red Sox', 'BOS')
const base = {
  away_team: away,
  home_team: home,
  home_score: 4,
  away_score: 3,
  start_time: '2026-10-01T23:10:00Z',
  scheduled_innings: 9,
  game_number: 1,
  doubleheader: 'N',
  venue_name: 'Fenway Park',
  start_time_tbd: false,
}
export const gamePreviewSlate = {
  date: '2026-10-01',
  freshness: 'fresh',
  last_synced_at: null,
  games: [
    {
      ...base,
      id: 'live',
      status: 'live',
      inning: 7,
      inning_half: 'Top',
      outs: 1,
      first_occupied: true,
      second_occupied: false,
      third_occupied: true,
    },
    { ...base, id: 'break', status: 'live', inning: 8, inning_half: 'Middle', outs: 3 },
    { ...base, id: 'scheduled', status: 'scheduled', home_score: null, away_score: null },
    { ...base, id: 'final', status: 'final', inning: 11 },
    { ...base, id: 'postponed', status: 'postponed', home_score: null, away_score: null },
  ],
}
