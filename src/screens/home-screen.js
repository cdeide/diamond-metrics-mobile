import React, { useState } from 'react'
import { View, TextInput, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import TeamsScreen from './teams-screen'
import { useAppTheme, useThemedStyles } from '../theme/theme-context'

export default function HomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('')
  const { theme } = useAppTheme()
  const styles = useThemedStyles(createStyles)

  const openSearch = () => {
    navigation.navigate('Search', {
      screen: 'SearchScreen',
      params: { query: searchQuery.trim() },
    })
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons
          name="search"
          size={20}
          color={theme.colors.textMuted}
          style={styles.searchIcon}
        />
        <TextInput
          accessibilityLabel="Search by player or team"
          style={styles.searchInput}
          placeholder="Search by player or team"
          placeholderTextColor={theme.colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={openSearch}
          returnKeyType="search"
        />
      </View>
      <TeamsScreen navigation={navigation} />
    </View>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radii.sm,
      minHeight: 55,
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.xl,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    searchIcon: {
      marginRight: theme.spacing.sm,
    },
    searchInput: {
      flex: 1,
      color: theme.colors.text,
      fontSize: 16,
    },
  })
