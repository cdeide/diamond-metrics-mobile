import React from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { AppText } from './themed'
import { useThemedStyles } from '../theme/theme-context'

const logo = require('../../assets/diamond-metrics-logo.png')

export default function AppHeaderTitle({ title }) {
  const styles = useThemedStyles(createStyles)

  return (
    <View style={styles.container}>
      <Image
        source={logo}
        style={styles.logo}
        resizeMode="contain"
        accessible
        accessibilityLabel="DiamondMetrics logo"
      />
      <AppText variant="label" numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
    </View>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.spacing.sm,
    },
    logo: {
      height: 40,
      width: 40,
    },
    title: {
      ...theme.typography.title,
      color: theme.colors.text,
    },
  })
