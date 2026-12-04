import { useTabScroll } from '../navigation/tab-scroll-context'
import useTabContentInset from '../navigation/use-tab-content-inset'
import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import EntityImage from '../components/entity-image'
import { searchAPI } from '../services/api'
import { AppText, Card, Screen, Surface } from '../components/themed'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'

const SEARCH_DELAY_MS = 300

export default function SearchScreen({ navigation, route }) {
  const bottomInset = useTabContentInset()
  const onScroll = useTabScroll()
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStyles)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('initial')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (route?.params?.query !== undefined) {
      setQuery(route.params.query)
    }
  }, [route?.params])

  useEffect(() => {
    const trimmedQuery = query.trim()

    if (!trimmedQuery) {
      setResults([])
      setStatus('initial')
      setMessage('')
      return undefined
    }

    if (trimmedQuery.length < 2) {
      setResults([])
      setStatus('too-short')
      setMessage('Enter at least 2 characters to search.')
      return undefined
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setStatus('loading')
      setMessage('')

      try {
        const response = await searchAPI.search(trimmedQuery, 20, controller.signal)
        setResults(response.data.results)
        setStatus(response.data.results.length ? 'results' : 'empty')
      } catch (error) {
        if (error.code === 'ERR_CANCELED') {
          return
        }

        const detail = error.response?.data?.detail
        setResults([])
        if (error.response?.status === 422 && detail?.message) {
          setStatus('invalid')
          setMessage(detail.message)
        } else {
          setStatus('error')
          setMessage('Search is unavailable right now. Please try again.')
        }
      }
    }, SEARCH_DELAY_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const openResult = (result) => {
    if (result.entity_type === 'team') {
      navigation.push('Players', { teamId: result.id, teamName: result.title })
      return
    }

    navigation.navigate('PlayerDetail', { playerId: result.id })
  }

  const renderResult = ({ item }) => (
    <Card accessibilityRole="button" onPress={() => openResult(item)} style={styles.resultCard}>
      <View style={styles.resultHeader}>
        <EntityImage uri={item.image_url} label={item.title} team={item.entity_type === 'team'} />
        <AppText variant="title" style={styles.resultTitle}>
          {item.title}
        </AppText>
        <AppText color={theme.colors.accent} style={styles.entityType} variant="label">
          {item.entity_type}
        </AppText>
      </View>
      <AppText variant="caption" style={styles.resultSubtitle}>
        {item.subtitle}
      </AppText>
      {item.matched_stats.map((stat) => (
        <View key={`${stat.key}-${stat.label}`}>
          <View style={styles.statMatch}>
            <AppText color={theme.colors.accent} style={styles.statLabel} variant="label">
              {stat.label}
            </AppText>
            <AppText color={theme.colors.accent} style={styles.statValue} variant="caption">
              {stat.value} {stat.operator} {stat.threshold}
            </AppText>
          </View>
          {stat.adjusted_stat_source && (
            <AppText variant="caption" style={styles.resultSubtitle}>
              {stat.adjusted_stat_source.source} · {stat.adjusted_stat_source.release_date}
            </AppText>
          )}
        </View>
      ))}
    </Card>
  )

  const renderFeedback = () => {
    if (status === 'loading') {
      return (
        <View style={styles.feedback}>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <AppText variant="muted" style={styles.feedbackText}>
            Searching…
          </AppText>
        </View>
      )
    }

    if (status === 'initial') {
      return (
        <View style={styles.feedback}>
          <AppText variant="title" style={styles.feedbackTitle}>
            Search Diamond Metrics
          </AppText>
          <AppText variant="muted" style={styles.feedbackText}>
            Find teams and players, or filter stats with searches like Judge, Yankees, HR &gt; 30,
            and ERA &lt; 3.
          </AppText>
        </View>
      )
    }

    if (status === 'empty') {
      return (
        <View style={styles.feedback}>
          <AppText variant="title" style={styles.feedbackTitle}>
            No results found
          </AppText>
          <AppText variant="muted" style={styles.feedbackText}>
            Try a player, team, or stat filter.
          </AppText>
        </View>
      )
    }

    if (status !== 'results') {
      return (
        <View style={styles.feedback}>
          <AppText
            variant={status === 'error' ? 'error' : 'muted'}
            style={status === 'error' ? styles.errorText : styles.feedbackText}
          >
            {message}
          </AppText>
        </View>
      )
    }

    return null
  }

  return (
    <Screen>
      <Surface elevated style={styles.searchBar}>
        <Ionicons name="search" size={20} color={theme.colors.textMuted} />
        <TextInput
          accessibilityLabel="Search teams, players, and stats"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="never"
          onChangeText={setQuery}
          placeholder="Search players, teams, or stats"
          placeholderTextColor={theme.colors.placeholder}
          returnKeyType="search"
          selectionColor={theme.colors.accent}
          style={styles.searchInput}
          value={query}
        />
        {query.length > 0 && (
          <TouchableOpacity
            accessibilityLabel="Clear search"
            accessibilityRole="button"
            onPress={() => setQuery('')}
            style={styles.clearButton}
          >
            <Ionicons name="close-circle" size={20} color={theme.colors.textMuted} />
          </TouchableOpacity>
        )}
      </Surface>

      {status === 'results' ? (
        <FlatList
          contentContainerStyle={[styles.resultsList, { paddingBottom: bottomInset }]}
          scrollIndicatorInsets={{ bottom: bottomInset }}
          onScroll={onScroll}
          scrollEventThrottle={16}
          data={results}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) => `${item.entity_type}-${item.id}`}
          renderItem={renderResult}
        />
      ) : (
        renderFeedback()
      )}
    </Screen>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      margin: theme.spacing.lg,
      paddingHorizontal: theme.spacing.md,
      minHeight: 48,
    },
    searchInput: {
      flex: 1,
      paddingHorizontal: 10,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.colors.text,
    },
    clearButton: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 36,
      height: 44,
    },
    feedback: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.xxl,
    },
    feedbackTitle: {
      marginBottom: theme.spacing.sm,
    },
    feedbackText: {
      textAlign: 'center',
      lineHeight: 23,
    },
    errorText: { textAlign: 'center' },
    resultsList: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
    },
    resultCard: {
      marginBottom: theme.spacing.md,
      padding: theme.spacing.lg,
    },
    resultHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing.md,
    },
    resultTitle: { flex: 1 },
    entityType: {
      textTransform: 'uppercase',
    },
    resultSubtitle: {
      marginTop: theme.spacing.xs,
      color: theme.colors.textMuted,
    },
    statMatch: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      marginTop: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.accentStrong,
      borderRadius: theme.radii.sm,
      backgroundColor: theme.colors.accentSoft,
    },
    statLabel: {
      marginRight: theme.spacing.sm,
    },
    statValue: {},
  })
