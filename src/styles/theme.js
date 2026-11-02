import { darkTheme, lightTheme, teamColors } from './color'

// TODO: Make this come from user preferences
export const getTheme = (isDark = true, favoriteTeam = null) => {
    const baseTheme = isDark ? darkTheme : lightTheme

    if (favoriteTeam && teamColors[favoriteTeam]) {
        return {
            ...baseTheme,
            accent: teamColors[favoriteTeam].primary,
            accentSecondary: teamColors[favoriteTeam].secondary,
        }
    }

    return baseTheme
}

// TODO: For now hard code to dark theme
export const theme = getTheme(true)
