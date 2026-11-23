import React from 'react'
import { StyleSheet, View } from 'react-native'
import { AppText } from './themed'
import { useThemedStyles } from '../theme/theme-context'

import { useSplashLanding } from './startup-splash'

import BrandLogo from './brand-logo'
const LOGO_SIZE = 40

export default function AppHeaderTitle({ title }) {
  const styles = useThemedStyles(createStyles)
  const landing = useSplashLanding()
  const target = title === 'MLB Teams' ? landing : null

  return (
    <View style={styles.container}>
      <View ref={target} collapsable={false} style={[styles.logo, target && { opacity: 0 }]}>
        <BrandLogo size={LOGO_SIZE} />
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
    title: {
      ...theme.typography.title,
      color: theme.colors.text,
    },
  })
