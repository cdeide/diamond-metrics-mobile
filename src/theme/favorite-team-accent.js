import { contrastRatio } from './color-contrast.js'

export function activeFavoriteTeamId({ status, user, preferences }) {
  if (status === 'signedIn') return user?.favorite_team_id ?? null
  if (status === 'guest' || status === 'onboarding') return preferences.guestTeamId
  return null
}

function mix(first, second, amount) {
  const channels = [1, 3, 5].map((index) => {
    const start = parseInt(first.slice(index, index + 2), 16)
    const end = parseInt(second.slice(index, index + 2), 16)
    return Math.round(start + (end - start) * amount)
      .toString(16)
      .padStart(2, '0')
  })
  return '#' + channels.join('')
}

function readableAccent(color, surfaces, toward, minimum, tintBase) {
  for (let step = 0; step < 20; step += 1) {
    const shade = step === 0 ? color : mix(color, toward, step / 20)
    const backgrounds = tintBase ? [...surfaces, mix(tintBase, shade, 0.14)] : surfaces
    if (backgrounds.every((surface) => contrastRatio(shade, surface) >= minimum)) return shade
  }
  return toward
}

export function withFavoriteTeamAccent(colors, secondaryColor, dark) {
  if (!/^#[0-9a-f]{6}$/i.test(secondaryColor ?? '')) return colors

  const toward = dark ? '#FFFFFF' : '#000000'
  const surfaces = [
    colors.background,
    colors.surface,
    colors.surfaceElevated,
    colors.scoreboardTrack,
  ]
  const accent = readableAccent(secondaryColor, surfaces, toward, 4.5, colors.surface)
  const accentStrong = readableAccent(secondaryColor, surfaces, toward, 3)
  const onAccent = contrastRatio(accentStrong, '#FFFFFF') >= 4.5 ? '#FFFFFF' : '#000000'

  return {
    ...colors,
    logoAccent: secondaryColor,
    accent,
    accentStrong,
    accentPressed: accentStrong,
    accentSoft: mix(colors.surface, accent, 0.14),
    onAccent,
  }
}
