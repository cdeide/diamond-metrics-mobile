import { withFavoriteTeamAccent } from './favorite-team-accent.js'

export const royalVioletAccent = {
  base: '#6D28D9',
  strong: '#5B21B6',
  bright: '#A78BFA',
  softDark: '#2E1A47',
  softLight: '#EDE9FE',
}

const sharedTokens = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  radii: {
    sm: 8,
    md: 10,
    lg: 12,
    pill: 999,
  },
  typography: {
    heading: { fontSize: 24, fontWeight: '700' },
    title: { fontSize: 18, fontWeight: '700' },
    body: { fontSize: 16, fontWeight: '400' },
    caption: { fontSize: 14, fontWeight: '400' },
    label: { fontSize: 12, fontWeight: '700' },
  },
}

const darkColors = (accent) => ({
  background: '#121214',
  scoreboardTrack: '#19191D',
  surface: '#1F1F23',
  surfaceElevated: '#29292E',
  winnerRow: '#3E3E45',
  surfacePressed: '#34343A',
  border: '#3A3A41',
  text: '#F4F4F5',
  textMuted: '#A1A1AA',
  placeholder: '#7D7D87',
  accent: accent.bright,
  accentStrong: accent.base,
  accentPressed: accent.strong,
  accentSoft: accent.softDark,
  onAccent: '#FFFFFF',
  error: '#F87171',
  live: '#F87171',
  shadow: '#000000',
})

const lightColors = (accent) => ({
  background: '#F5F5F7',
  scoreboardTrack: '#E9E9EE',
  surface: '#FFFFFF',
  surfaceElevated: '#ECECF0',
  winnerRow: '#D8D8DF',
  surfacePressed: '#E2E2E7',
  border: '#D7D7DE',
  text: '#18181B',
  textMuted: '#686873',
  placeholder: '#85858F',
  accent: accent.base,
  accentStrong: accent.strong,
  accentPressed: accent.strong,
  accentSoft: accent.softLight,
  onAccent: '#FFFFFF',
  error: '#B42318',
  live: '#B42318',
  shadow: '#18181B',
})

export function createAppTheme(mode, secondaryColor) {
  const dark = mode === 'dark'
  const colors = dark ? darkColors(royalVioletAccent) : lightColors(royalVioletAccent)

  return {
    ...sharedTokens,
    dark,
    colors: withFavoriteTeamAccent(colors, secondaryColor, dark),
    elevation: {
      card: {
        shadowColor: dark ? '#000000' : '#18181B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: dark ? 0.28 : 0.1,
        shadowRadius: 5,
        elevation: 3,
      },
    },
  }
}
