export function slateToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const part = (type) => parts.find((value) => value.type === type).value
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function gameStatusLabel(game) {
  if (game.status === 'scheduled') {
    return game.start_time_tbd
      ? 'Time TBD'
      : new Date(game.start_time).toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
          timeZoneName: 'short',
        })
  }
  if (game.status === 'final') {
    return game.inning > game.scheduled_innings ? `Final / ${game.inning}` : 'Final'
  }
  if (game.status === 'live') {
    const half = { Top: 'Top', Bottom: 'Bot', Middle: 'Mid', End: 'End' }[game.inning_half]
    return game.inning != null && half ? `${half} ${game.inning}` : 'In progress'
  }
  return (
    { delayed: 'Delayed', postponed: 'Postponed', suspended: 'Suspended', cancelled: 'Cancelled' }[
      game.status
    ] ||
    game.provider_status ||
    'Status unavailable'
  )
}

export function gameScore(game, side) {
  return game.status === 'scheduled' ? '—' : (game[`${side}_score`] ?? '—')
}

export function gameWinner(game, side) {
  return (
    game.status === 'final' &&
    game.home_score != null &&
    game.away_score != null &&
    game[`${side}_score`] > game[`${side === 'home' ? 'away' : 'home'}_score`]
  )
}

export function gameAccessibilityLabel(game) {
  const teams = ['away', 'home']
    .map((side) => {
      const team = game[`${side}_team`]
      return `${team.city} ${team.name}: ${gameScore(game, side)}`
    })
    .join(', ')
  const live = game.status === 'live'
  const bases = ['first', 'second', 'third'].filter((base) => game[`${base}_occupied`] === true)
  const knownBases = ['first', 'second', 'third'].every((base) => game[`${base}_occupied`] != null)
  return [
    teams,
    gameStatusLabel(game),
    live && game.outs != null ? `${game.outs} ${game.outs === 1 ? 'out' : 'outs'}` : null,
    live && knownBases
      ? bases.length
        ? `Runners on ${bases.join(' and ')}`
        : 'Bases empty'
      : null,
    game.doubleheader !== 'N' ? `Game ${game.game_number}` : null,
  ]
    .filter(Boolean)
    .join('. ')
}
