import React from 'react'
import { StyleSheet } from 'react-native'
import { AppText, Screen } from '../components/themed'
import { useThemedStyles } from '../theme/theme-context'

export default function PlayersScreen({ route }) {
  const styles = useThemedStyles(createStyles)
  const { teamName } = route.params

  return (
    <Screen style={styles.container}>
      <AppText variant="heading" style={styles.text}>
        {teamName}
      </AppText>
      <AppText variant="muted" style={[styles.text, { marginTop: 12 }]}>
        Team profile and roster coming next.
      </AppText>
    </Screen>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: theme.spacing.xl,
    },
    text: {
      textAlign: 'center',
    },
  })
