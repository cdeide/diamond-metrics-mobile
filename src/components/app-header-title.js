import React from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { AppText } from './themed'
import { useThemedStyles } from '../theme/theme-context'

const logo = require('../../assets/diamond-metrics-logo.png')
const LOGO_SIZE = 40
const LOGO_SCALE = LOGO_SIZE / 1254

export default function AppHeaderTitle({ title }) {
  const styles = useThemedStyles(createStyles)

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Image
          source={logo}
          style={styles.logo}
          resizeMode="contain"
          accessible
          accessibilityLabel="DiamondMetrics logo"
        />
        {styles.teamCorner && <View pointerEvents="none" style={styles.teamCorner} />}
      </View>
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
      height: LOGO_SIZE,
      width: LOGO_SIZE,
    },
    // These coordinates follow the inner triangle in the original logo.
    ...(theme.colors.logoAccent && {
      teamCorner: {
        position: 'absolute',
        top: 192 * LOGO_SCALE,
        right: 174 * LOGO_SCALE,
        width: 0,
        height: 0,
        borderTopWidth: 315 * LOGO_SCALE,
        borderLeftWidth: 310 * LOGO_SCALE,
        borderTopColor: theme.colors.logoAccent,
        borderLeftColor: 'transparent',
      },
    }),
    title: {
      ...theme.typography.title,
      color: theme.colors.text,
    },
  })
