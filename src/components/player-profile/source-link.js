import React from 'react'
import { Alert, Linking, Pressable } from 'react-native'
import { AppText } from '../themed'
import { useAppTheme } from '../../theme/theme-context'

export function SourceLink({ label, url, color }) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => Linking.openURL(url).catch(() => Alert.alert('Unable to open source'))}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <AppText
        variant="caption"
        color={color || theme.colors.textMuted}
        style={{ fontSize: 12, textDecorationLine: 'underline' }}
      >
        {label}
      </AppText>
    </Pressable>
  )
}

export function ReferenceCredit({ source, label }) {
  if (!source) return null
  const credit = [label, source.source, source.release_date && `Release ${source.release_date}`]
    .filter(Boolean)
    .join(' · ')
  return (
    <SourceLink label={credit} url="https://www.baseball-reference.com/about/war_explained.shtml" />
  )
}
