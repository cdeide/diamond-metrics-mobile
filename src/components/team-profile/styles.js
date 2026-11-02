import { StyleSheet } from 'react-native'

export const createTeamStyles = (theme) =>
  StyleSheet.create({
    scroll: {
      padding: 16,
      paddingBottom: 40,
    },
    content: {
      width: '100%',
      maxWidth: 1100,
      alignSelf: 'center',
      gap: 20,
    },
    eyebrow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 8,
    },
    hero: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 28,
      padding: 24,
      borderTopWidth: 3,
      borderTopColor: theme.colors.accent,
    },
    compactHero: {
      padding: 12,
      gap: 14,
    },
    logoCard: {
      padding: 10,
      borderWidth: 1,
      borderColor: theme.colors.accent,
      borderRadius: 12,
      backgroundColor: theme.colors.accentSoft,
    },
    cardLabel: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 12,
    },
    identity: {
      flex: 1,
      minWidth: 0,
    },
    city: {
      fontSize: 20,
      color: theme.colors.textMuted,
    },
    name: {
      fontSize: 44,
      fontWeight: '900',
      textTransform: 'uppercase',
      letterSpacing: -1,
    },
    badges: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 14,
    },
    badge: {
      padding: 8,
      backgroundColor: theme.colors.accentSoft,
      borderRadius: 6,
    },
    heroCaption: {
      marginTop: 16,
    },
    summary: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    summaryTile: {
      flex: 1,
      minWidth: 85,
      padding: 14,
      borderTopWidth: 2,
      borderTopColor: theme.colors.accent,
    },
    summaryValue: {
      fontSize: 32,
      fontWeight: '800',
      marginVertical: 8,
      fontVariant: ['tabular-nums'],
    },
    note: {
      flexDirection: 'row',
      gap: 12,
      padding: 16,
    },
    noteText: {
      flex: 1,
      color: theme.colors.textMuted,
      lineHeight: 20,
    },
    sectionHeader: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
    },
    sectionTitle: {
      fontSize: 14,
      letterSpacing: 2,
      fontWeight: '800',
    },
    leaders: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    leader: {
      flexGrow: 1,
      flexBasis: 210,
      padding: 16,
    },
    leaderValue: {
      fontSize: 36,
      fontWeight: '900',
      marginVertical: 12,
      fontVariant: ['tabular-nums'],
    },
    leaderPerson: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    playerLast: {
      fontSize: 21,
      fontWeight: '800',
    },
    filters: {
      flexDirection: 'row',
      gap: 8,
    },
    filter: {
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    selectedFilter: {
      backgroundColor: theme.colors.accentSoft,
      borderColor: theme.colors.accent,
    },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      gap: 10,
    },
    input: {
      flex: 1,
      minWidth: 0,
      color: theme.colors.text,
      fontSize: 16,
      paddingVertical: 14,
    },
    roster: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 14,
    },
    playerCard: {
      flexGrow: 1,
      flexBasis: 280,
      padding: 16,
    },
    playerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    playerStats: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderColor: theme.colors.border,
      marginTop: 16,
      paddingTop: 14,
    },
    miniValue: {
      fontSize: 23,
      fontWeight: '700',
      marginTop: 6,
      fontVariant: ['tabular-nums'],
    },
    empty: {
      padding: 28,
      gap: 14,
      alignItems: 'center',
    },
    feedback: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      gap: 16,
    },
    retry: {
      padding: 14,
      backgroundColor: theme.colors.accentSoft,
      borderRadius: 8,
    },
  })
