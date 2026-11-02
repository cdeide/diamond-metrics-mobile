import React from 'react'
import { View, useWindowDimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { AppText, Surface } from '../themed'
import EntityImage from '../entity-image'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { createTeamStyles } from './styles'

export default function TeamHero({ team }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createTeamStyles)
  const { width } = useWindowDimensions()
  const fullName = `${team.city} ${team.name}`
  return (
    <Surface style={[styles.hero, width < 500 && styles.compactHero]}>
      <View style={styles.logoCard}>
        <EntityImage
          uri={team.logo_url}
          label={`${fullName} logo`}
          size={width < 500 ? 100 : 168}
          team
        />
        <View style={styles.cardLabel}>
          <AppText variant="label" color={theme.colors.accent}>
            {team.abbreviation}
          </AppText>
          <Ionicons name="diamond-outline" color={theme.colors.accent} size={16} />
        </View>
      </View>
      <View style={styles.identity}>
        <AppText style={styles.city}>{team.city}</AppText>
        <AppText accessibilityRole="header" style={[styles.name, width < 500 && { fontSize: 28 }]}>
          {team.name}
        </AppText>
        <View style={styles.badges}>
          <View style={styles.badge}>
            <AppText variant="label" color={theme.colors.accent}>
              {team.league.toUpperCase()} LEAGUE
            </AppText>
          </View>
          <View style={styles.badge}>
            <AppText variant="label" color={theme.colors.accent}>
              {team.division.toUpperCase()} DIVISION
            </AppText>
          </View>
        </View>
        <AppText variant="muted" style={styles.heroCaption}>
          The identity. The talent. The numbers.
        </AppText>
      </View>
    </Surface>
  )
}
