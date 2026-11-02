export const isPitcher = (player) =>
  /^(P|SP|RP|CP|TWP)$/i.test(player.position) || !!player.pitching_stats
export const isHitter = (player) =>
  !/^(P|SP|RP|CP)$/i.test(player.position) || !!player.batting_stats

export function findRosterLeader(players, key, statsKey, ascending = false) {
  return players
    .filter((player) => player[statsKey]?.[key] != null && player[statsKey].games_played > 0)
    .sort(
      (first, second) =>
        (ascending ? 1 : -1) * (first[statsKey][key] - second[statsKey][key]) ||
        first.last_name.localeCompare(second.last_name),
    )[0]
}
