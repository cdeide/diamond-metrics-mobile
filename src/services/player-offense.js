import { formatStat, referenceMetrics } from './player-stats.js'

const percent = (value) => (value == null ? null : formatStat(value, 1) + '%')
const rate = (value) => (value == null ? null : percent(100 * value))
const decimal = (value, digits = 3) => (value == null ? null : formatStat(value, digits))
const unit = (value, suffix) => (value == null ? null : formatStat(value, 1) + suffix)
function row(label, values) {
  return { label, values: Object.entries(values) }
}

// The snapshot can be absent for historical seasons, or available during a line request failure.
export function offenseLine({ batting, snapshot }) {
  const stats = snapshot?.stats
  const season = stats?.mlb?.season
  const advanced = stats?.mlb?.sabermetrics
  return {
    avg: batting?.batting_average ?? season?.avg,
    obp: batting?.on_base_percentage ?? season?.obp,
    slg: batting?.slugging_percentage ?? season?.slg,
    ops: batting?.ops ?? season?.ops,
    wrc_plus:
      batting?.wrc_plus ?? (advanced?.wRcPlus == null ? null : Math.round(advanced.wRcPlus)),
    ops_plus: batting ? batting.ops_plus : stats?.baseball_reference?.ops_plus,
    wrc: batting?.wrc ?? advanced?.wRc,
    games: batting?.games_played ?? season?.gamesPlayed,
    pa: season?.plateAppearances,
  }
}

export function scoutingCards(profile) {
  const batting = profile.batting ?? {}
  const stats = profile.snapshot?.stats
  const season = stats?.mlb?.season ?? {}
  const steals = batting.stolen_bases ?? season.stolenBases
  const caught = batting.caught_stealing ?? season.caughtStealing
  const babip = batting.babip ?? season.babip
  const cards = [
    basicStats(profile),
    plateDiscipline(stats),
    battedBall(stats, babip),
    baserunning(profile, { steals, caught }),
  ]
  for (const card of cards) {
    const [firstRow] = card.rows
    card.rows = card.rows.filter((group) => group.values.some(([, value]) => value != null))
    // Keep the Basic Stats preview on the batting line even if its values are unavailable.
    if (card.id === 'basic' && card.rows.length && card.rows[0] !== firstRow) {
      card.rows.unshift(firstRow)
    }
  }
  return cards.filter((card) => card.rows.length)
}

export function basicValues(profile) {
  const batting = profile.batting ?? {}
  const stats = profile.snapshot?.stats
  const { season = {}, seasonAdvanced: advanced = {}, sabermetrics } = stats?.mlb ?? {}
  const derived = stats?.derived
  const line = offenseLine(profile)
  const woba = batting.woba ?? sabermetrics?.woba
  const babip = batting.babip ?? season.babip
  const values = {
    AVG: line.avg,
    OBP: line.obp,
    SLG: line.slg,
    OPS: line.ops,
    ISO: batting.iso ?? advanced.iso,
    G: line.games,
    PA: batting.plate_appearances ?? line.pa,
    AB: batting.at_bats ?? season.atBats,
    H: batting.hits ?? season.hits,
    HR: batting.home_runs ?? season.homeRuns,
    RBI: batting.rbi ?? season.rbi,
    R: batting.runs ?? season.runs,
    '1B': derived?.singles,
    '2B': batting.doubles ?? season.doubles,
    '3B': batting.triples ?? season.triples,
    XBH: derived?.extra_base_hits,
    TB: batting.total_bases ?? season.totalBases,
    BB: batting.walks ?? season.baseOnBalls,
    IBB: batting.intentional_walks ?? season.intentionalWalks,
    SO: batting.strikeouts ?? season.strikeOuts,
    HBP: batting.hit_by_pitch ?? season.hitByPitch,
    SF: batting.sacrifice_flies ?? season.sacFlies,
    SH: batting.sacrifice_bunts ?? season.sacBunts,
    GIDP: batting.grounded_into_double_play ?? season.groundIntoDoublePlay,
    'wRC+': line.wrc_plus,
    'OPS+': line.ops_plus,
    wOBA: woba,
    BABIP: babip,
    wRAA: batting.wraa ?? sabermetrics?.wRaa,
    SB: batting.stolen_bases ?? season.stolenBases,
    CS: batting.caught_stealing ?? season.caughtStealing,
    wRC: line.wrc,
    'MLB WAR': batting.war ?? sabermetrics?.war,
    bWAR: batting.component_stat_source ? batting.bwar : null,
    WAA: batting.component_stat_source ? batting.waa : null,
  }
  const { H, HR, BB, SO, '2B': doubles, '3B': triples } = values
  if ([doubles, triples, HR].every(Number.isFinite)) {
    values.XBH ??= doubles + triples + HR
    if (H != null) values.TB ??= H + doubles + 2 * triples + 3 * HR
  }
  if (H != null && values.XBH != null) values['1B'] ??= H - values.XBH
  values['BB/SO'] = SO > 0 && BB != null ? BB / SO : null
  return values
}

function basicStats(profile) {
  const stats = basicValues(profile)
  const wins = referenceMetrics(profile.batting, 'value').map(([, label]) => label)
  const value = { 'MLB WAR': decimal(stats['MLB WAR'], 1) }
  for (const key of wins) value[key] = decimal(stats[key], 1)
  const credit = wins.length
    ? { label: wins.join(', '), source: profile.batting.component_stat_source }
    : null
  return {
    id: 'basic',
    title: 'Basic Stats',
    icon: 'list-outline',
    rows: [
      row('Batting line', {
        AVG: decimal(stats.AVG),
        OBP: decimal(stats.OBP),
        SLG: decimal(stats.SLG),
        OPS: decimal(stats.OPS),
        ISO: decimal(stats.ISO),
      }),
      { ...row('Player value', value), credit },
      row('Season totals', {
        G: stats.G,
        PA: stats.PA,
        AB: stats.AB,
        R: stats.R,
        H: stats.H,
        HR: stats.HR,
        RBI: stats.RBI,
        SB: stats.SB,
        CS: stats.CS,
      }),
      row('Hits and power', {
        '1B': stats['1B'],
        '2B': stats['2B'],
        '3B': stats['3B'],
        XBH: stats.XBH,
        TB: stats.TB,
      }),
      row('Plate outcomes', {
        BB: stats.BB,
        IBB: stats.IBB,
        SO: stats.SO,
        HBP: stats.HBP,
        SF: stats.SF,
        SH: stats.SH,
        GIDP: stats.GIDP,
      }),
      row('Production', {
        'OPS+': stats['OPS+'],
        'wRC+': stats['wRC+'],
        wOBA: decimal(stats.wOBA),
        BABIP: decimal(stats.BABIP),
        wRAA: decimal(stats.wRAA, 1),
      }),
    ],
  }
}

function plateDiscipline(stats) {
  const plate = stats?.savant?.batting
  const advanced = stats?.mlb?.seasonAdvanced ?? {}
  const derived = stats?.derived
  return {
    id: 'discipline',
    title: 'Plate Discipline',
    icon: 'grid-outline',
    rows: [
      row('Swing decisions', {
        Swing: percent(plate?.swing_percent),
        Chase: percent(plate?.oz_swing_percent),
        Whiff: percent(plate?.whiff_percent),
      }),
      row('Plate appearances', {
        'BB%': percent(derived?.bb_percent),
        'K%': percent(derived?.k_percent),
        'BB/K': decimal(advanced.walksPerStrikeout, 2),
        'Pitches/PA': decimal(advanced.pitchesPerPlateAppearance, 2),
      }),
      row('In the zone', {
        Pitches: plate?.in_zone,
        Swings: plate?.in_zone_swing,
        Contact: percent(plate?.iz_contact_percent),
        Misses: plate?.in_zone_swing_miss,
      }),
      row('Outside the zone', {
        Pitches: plate?.out_zone,
        Swings: plate?.out_zone_swing,
        Contact: percent(plate?.oz_contact_percent),
        Misses: plate?.out_zone_swing_miss,
      }),
      row('Strikes', {
        'First pitch': percent(plate?.f_strike_percent),
        Swinging: percent(derived?.swstr_percent),
      }),
    ],
  }
}

function battedBall(stats, babip) {
  const { batting: plate, contact, spray } = stats?.savant ?? {}
  return {
    id: 'contact',
    title: 'Batted Ball',
    icon: 'baseball-outline',
    rows: [
      row('Contact quality', {
        'Avg EV': unit(contact?.avg_hit_speed, ' mph'),
        'Hard-hit': percent(contact?.ev95percent),
        Barrel: percent(contact?.brl_percent),
      }),
      row('Exit velocity', {
        'Max EV': unit(contact?.max_hit_speed, ' mph'),
        'Hard hits': contact?.ev95plus,
        Barrels: contact?.barrels,
        BBE: contact?.attempts,
      }),
      row('Launch angle', {
        Average: unit(contact?.avg_hit_angle, '°'),
        'Sweet spot': percent(contact?.anglesweetspotpercent),
        'Barrels/PA': percent(contact?.brl_pa),
      }),
      row('Spray direction', {
        Pull: rate(spray?.pull_rate),
        Center: rate(spray?.straight_rate),
        Opposite: rate(spray?.oppo_rate),
      }),
      row('Trajectory', {
        Grounder: rate(spray?.gb_rate),
        Liner: rate(spray?.ld_rate),
        Fly: rate(spray?.fb_rate),
        'Pop-up': rate(spray?.pu_rate),
      }),
      row('Expected stats', {
        xBA: decimal(plate?.xba),
        xSLG: decimal(plate?.xslg),
        xwOBA: decimal(plate?.xwoba),
      }),
      row('Results on contact', {
        BABIP: decimal(babip),
        wOBAcon: decimal(plate?.wobacon),
        xwOBAcon: decimal(plate?.xwobacon),
      }),
    ],
  }
}

function baserunning({ batting, snapshot }, { steals, caught }) {
  const { advance, speed, running } = snapshot?.stats?.savant ?? {}
  const sabermetrics = snapshot?.stats?.mlb?.sabermetrics
  const derived = snapshot?.stats?.derived
  const attempts =
    derived?.steal_attempts ?? (steals != null && caught != null ? steals + caught : null)
  return {
    id: 'running',
    title: 'Baserunning',
    icon: 'shoe-cleat',
    rows: [
      row('Stealing bases', {
        SB: steals,
        CS: caught,
        Attempts: attempts,
        Success:
          percent(derived?.steal_success_percent) ??
          (attempts > 0 && steals != null ? rate(steals / attempts) : null),
      }),
      row('Taking extra bases', {
        Chances: advance?.n_opp_xb,
        Attempts: advance?.n_att_xb,
        Safe: advance?.n_safe,
        Out: advance?.n_out,
        Advance: rate(advance?.rate_safe),
      }),
      row('Speed', {
        'Sprint speed': unit(speed?.sprint_speed, ' ft/s'),
        'Competitive runs': speed?.competitive_runs,
        Bolts: speed?.bolts,
      }),
      row('Statcast run value', {
        Steals: decimal(running?.runner_runs_SBX, 2),
        'Extra bases': decimal(running?.runner_runs_XB, 2),
        Total: decimal(running?.runner_runs_tot, 2),
      }),
      row('MLB baserunning', {
        Runs: decimal(batting?.baserunning_runs ?? sabermetrics?.baseRunning, 1),
      }),
    ],
  }
}

const pitchNames = {
  FF: 'Four-seam',
  SL: 'Slider',
  SI: 'Sinker',
  CH: 'Changeup',
  FC: 'Cutter',
  ST: 'Sweeper',
  CU: 'Curveball',
  FS: 'Splitter',
  KC: 'Knuckle curve',
  SV: 'Slurve',
}
export function pitchBreakdown(pitches) {
  const groups = new Map()
  for (const pitch of pitches) {
    const type = pitch.pitch_type ?? 'Unknown'
    if (!groups.has(type))
      groups.set(type, { type: pitchNames[type] ?? type, seen: 0, inPlay: 0, hits: 0, homers: 0 })
    const group = groups.get(type)
    group.seen++
    if (pitch.is_in_play) group.inPlay++
    if (!pitch.ends_pa) continue
    if (['single', 'double', 'triple', 'home_run'].includes(pitch.pa_result)) group.hits++
    if (pitch.pa_result === 'home_run') group.homers++
  }
  return [...groups.values()].sort((a, batting) => batting.seen - a.seen)
}
