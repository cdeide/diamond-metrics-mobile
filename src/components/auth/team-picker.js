import React from 'react'
import { ScrollView, View } from 'react-native'
import { AppText } from '../themed'
import { AuthButton, AuthFeedback } from './controls'
import { useTeams } from '../../hooks/use-teams'

export default function TeamPicker({ value, onChange, disabled = false }) {
  const { teams, loading, error, retry } = useTeams()
  return (
    <View style={{ gap: 8 }}>
      <AuthFeedback busy={loading} error={error} />
      {error && <AuthButton label="Retry loading teams" secondary onPress={retry} />}
      {!loading && !error && teams.length === 0 && (
        <AppText variant="muted">No teams available yet. You can choose one later.</AppText>
      )}
      <AuthButton
        label={value === null ? '✓ No favorite team' : 'No favorite team'}
        secondary
        selected={value === null}
        disabled={disabled}
        onPress={() => onChange(null)}
      />
      <ScrollView
        style={{ maxHeight: 280 }}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {teams.map((team) => (
          <AuthButton
            key={team.id}
            secondary
            selected={value === team.id}
            disabled={disabled}
            label={`${value === team.id ? '✓ ' : ''}${team.city} ${team.name}`}
            onPress={() => onChange(team.id)}
          />
        ))}
      </ScrollView>
    </View>
  )
}
