import { useTabScroll } from '../navigation/tab-scroll-context'
import useTabContentInset from '../navigation/use-tab-content-inset'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native'
import EntityImage from '../components/entity-image'
import GamesStrip from '../components/games-strip'
import { teamsAPI } from '../services/api'
import { AppText, Card, Screen } from '../components/themed'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'

export default function TeamsScreen({ navigation }) {
  const bottomInset = useTabContentInset()
  const onScroll = useTabScroll()
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStyles)
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTeams()
  }, [])

  const fetchTeams = async () => {
    try {
      const response = await teamsAPI.getAll()
      setTeams(response.data)
    } catch (error) {
      console.error('Error fetching teams:', error)
    } finally {
      setLoading(false)
    }
  }

  const renderTeam = ({ item }) => (
    <Card
      accessibilityRole="button"
      style={styles.teamCard}
      onPress={() => navigation.navigate('Players', { teamId: item.id, teamName: item.name })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <EntityImage uri={item.logo_url} label={`${item.city} ${item.name} logo`} team />
        <View style={{ flex: 1 }}>
          <AppText variant="title" style={styles.teamName}>
            {item.city} {item.name}
          </AppText>
          <AppText variant="caption" style={styles.teamInfo}>
            {item.abbreviation} • {item.league} League • {item.division}
          </AppText>
        </View>
      </View>
    </Card>
  )

  return (
    <Screen>
      <FlatList
        data={teams}
        renderItem={renderTeam}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: bottomInset }]}
        scrollIndicatorInsets={{ bottom: bottomInset }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        ListHeaderComponent={
          <View>
            <GamesStrip />
            <AppText variant="title" style={{ marginBottom: 12 }}>
              MLB teams
            </AppText>
          </View>
        }
        ListEmptyComponent={
          loading ? <ActivityIndicator size="large" color={theme.colors.accent} /> : null
        }
      />
    </Screen>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    list: {
      padding: theme.spacing.lg,
    },
    teamCard: {
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.md,
    },
    teamName: {
      marginBottom: theme.spacing.xs,
    },
    teamInfo: {
      color: theme.colors.textMuted,
    },
  })
