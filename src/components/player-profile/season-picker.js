import React from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useAppTheme, useThemedStyles } from '../../theme/theme-context'
import { AppText } from '../themed'
import { createStatisticsStyles } from './statistics-styles'

export function SeasonButton({ year, onPress }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Select season, ${year ?? 'active season'}`}
      onPress={onPress}
      style={styles.seasonButton}
    >
      <AppText style={styles.sectionHeading}>{year ?? 'Season'}</AppText>
      <Ionicons name="chevron-down" size={16} color={theme.colors.accent} />
    </Pressable>
  )
}

export function SeasonPicker({ activeSeason, birthDate, selected, onChoose, onClose }) {
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStatisticsStyles)
  // The API supports year lookups but does not list seasons with coverage.
  const latest = Math.max(activeSeason ?? 0, new Date().getFullYear())
  const earliest = Math.max(1876, Number(birthDate?.slice(0, 4)) || 0)
  const years = Array.from({ length: latest - earliest + 1 }, (_, i) => latest - i).filter(
    (year) => year !== activeSeason,
  )
  return (
    <>
      <View style={styles.panelHeading}>
        <AppText variant="title" accessibilityRole="header">
          Regular season
        </AppText>
        <Pressable
          style={styles.expand}
          accessibilityRole="button"
          accessibilityLabel="Close seasons"
          onPress={onClose}
        >
          <Ionicons name="close" size={22} color={theme.colors.text} />
        </Pressable>
      </View>
      <FlatList
        data={[null, ...years]}
        keyExtractor={(year) => String(year)}
        renderItem={({ item }) => {
          const chosen = (selected ?? null) === item
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: chosen }}
              style={styles.disclosureButton}
              onPress={() => onChoose(item ?? undefined)}
            >
              <AppText>
                {item ?? (activeSeason ? `${activeSeason} · Active season` : 'Active season')}
              </AppText>
              {chosen && <Ionicons name="checkmark" color={theme.colors.accent} size={20} />}
            </Pressable>
          )
        }}
      />
    </>
  )
}
