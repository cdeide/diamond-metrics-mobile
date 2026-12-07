import { StyleSheet } from 'react-native'

export const createScreenStyles = (theme) =>
  StyleSheet.create({
    scroll: {
      padding: 16,
      paddingBottom: 40,
    },
    content: {
      maxWidth: 1100,
      width: '100%',
      alignSelf: 'center',
      gap: 20,
    },
    eyebrow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 8,
    },
    feedback: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      gap: 16,
    },
    button: {
      padding: 16,
      backgroundColor: theme.colors.accentSoft,
      borderRadius: 10,
    },
  })

export const createHeroStyles = (theme) =>
  StyleSheet.create({
    hero: {
      padding: 24,
      flexDirection: 'row',
      gap: 28,
      overflow: 'hidden',
      borderTopWidth: 3,
      borderTopColor: theme.colors.accent,
    },
    heroSmall: {
      padding: 12,
      gap: 14,
    },
    portrait: {
      width: 210,
      height: 280,
      backgroundColor: '#24163D',
      borderWidth: 2,
      borderColor: '#A78BFA',
      borderRadius: 12,
      overflow: 'hidden',
    },
    portraitSmall: {
      width: 112,
      height: 168,
    },
    watermark: {
      position: 'absolute',
      top: 0,
      right: -8,
      fontSize: 100,
      fontWeight: '900',
      color: '#493265',
    },
    photo: {
      width: '100%',
      height: '100%',
    },
    silhouette: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
    },
    cardFooter: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: '#372052',
      padding: 10,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    identity: {
      flex: 1,
      minWidth: 0,
      justifyContent: 'center',
    },
    firstName: {
      fontSize: 19,
      color: theme.colors.textMuted,
    },
    lastName: {
      fontSize: 48,
      fontWeight: '900',
      textTransform: 'uppercase',
      letterSpacing: -1,
    },
    position: {
      marginTop: 8,
      fontWeight: '800',
      fontSize: 18,
    },
    teamLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 12,
      minHeight: 44,
    },
    teamText: {
      flexShrink: 1,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
    bio: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      marginTop: 10,
    },
    bioItem: {
      minWidth: 65,
    },
    bioValue: {
      marginTop: 5,
      fontWeight: '600',
    },
  })

export const createStatisticsStyles = (theme) =>
  StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderColor: theme.colors.border,
      gap: 24,
    },
    tab: {
      paddingVertical: 14,
      borderBottomWidth: 3,
      borderColor: 'transparent',
    },
    activeTab: {
      borderColor: theme.colors.accent,
    },
    tabText: {
      fontWeight: '800',
      letterSpacing: 1,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    metric: {
      flexGrow: 1,
      flexBasis: 140,
      padding: 16,
      borderRadius: 10,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    featured: {
      flexBasis: 110,
      borderTopWidth: 3,
      borderTopColor: theme.colors.accent,
      backgroundColor: theme.colors.accentSoft,
    },
    value: {
      fontSize: 26,
      fontWeight: '800',
      marginTop: 8,
      fontVariant: ['tabular-nums'],
    },
    featuredValue: {
      fontSize: 32,
    },
    sourceLink: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
    metricDescription: {
      marginTop: 4,
      color: theme.colors.textMuted,
    },
    insight: {
      padding: 20,
      flexDirection: 'row',
      gap: 14,
    },
    insightText: {
      marginVertical: 8,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '800',
      letterSpacing: 2,
      marginTop: 10,
    },
    empty: {
      padding: 30,
      gap: 14,
      alignItems: 'center',
    },
  })
