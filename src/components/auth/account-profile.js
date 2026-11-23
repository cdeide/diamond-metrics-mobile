import React, { useState } from 'react'
import { View } from 'react-native'
import { AppText } from '../themed'
import { AuthButton, AuthFeedback } from './controls'
import TeamPicker from './team-picker'
import { useAuth } from '../../auth/auth-context'
import { useAuthAction } from '../../hooks/use-auth-action'
import { teamDisplayName } from '../../constants/team-colors'
import { useTeams } from '../../hooks/use-teams'

export default function AccountProfile() {
  const { user, session, preferences } = useAuth()
  const { teams } = useTeams()
  const [editing, setEditing] = useState(false)
  const { busy, error, run } = useAuthAction()
  const teamId = user ? user.favorite_team_id : preferences.guestTeamId
  const team = teams.find((item) => item.id === teamId)
  return (
    <View style={{ gap: 12 }}>
      <AppText variant="title">{user ? user.username : 'Exploring as a guest'}</AppText>
      <AppText variant="muted">
        {user ? user.email : 'Create an account to keep your favorite team across devices.'}
      </AppText>
      <AppText variant="label">Favorite team</AppText>
      <AppText>
        {team
          ? teamDisplayName(team)
          : teamId
            ? 'Saved favorite team'
            : 'No favorite team selected'}
      </AppText>
      <AuthButton
        secondary
        label={editing ? 'Done choosing' : 'Change favorite team'}
        disabled={busy}
        onPress={() => setEditing(!editing)}
      />
      {editing && (
        <TeamPicker
          value={teamId}
          disabled={busy}
          onChange={(id) => run(() => session.setFavoriteTeam(id))}
        />
      )}
      <AuthFeedback busy={busy} error={error} />
      {user ? (
        <AuthButton
          secondary
          label="Sign out"
          disabled={busy}
          onPress={() => run(session.signOut)}
        />
      ) : (
        <AuthButton label="Sign in or create an account" onPress={session.openSignIn} />
      )}
    </View>
  )
}
