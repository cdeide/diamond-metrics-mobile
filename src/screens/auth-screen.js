import React, { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppText, Screen, Surface } from '../components/themed'
import { AuthButton, AuthFeedback } from '../components/auth/controls'
import TeamPicker from '../components/auth/team-picker'
import AppearancePicker from '../components/auth/appearance-picker'
import AccountForm from '../components/auth/account-form'
import { useAuth } from '../auth/auth-context'
import { useAuthAction } from '../hooks/use-auth-action'
import { useThemedStyles } from '../theme/theme-context'

export default function AuthScreen() {
  const { status, preferences, error: sessionError, session } = useAuth()
  const styles = useThemedStyles(createStyles)
  const [form, setForm] = useState(null)
  const { busy, error, run } = useAuthAction()
  const stage = preferences.stage
  const onboarding = status === 'onboarding'
  let content
  if (status === 'restoring')
    content = (
      <>
        <AppText variant="title">Opening Diamond Metrics</AppText>
        <AuthFeedback busy />
      </>
    )
  else if (status === 'restoreError')
    content = (
      <>
        <AppText variant="heading">Unable to restore your session</AppText>
        <AuthFeedback error={sessionError} />
        <AuthButton label="Try again" disabled={busy} onPress={() => run(session.restore)} />
        <AuthButton
          secondary
          label="Continue as guest"
          disabled={busy}
          onPress={() => run(session.continueAsGuest)}
        />
      </>
    )
  else if (form || (onboarding && stage === 'account'))
    content = (
      <AccountForm
        key={form || 'signup'}
        initialMode={form || 'signup'}
        onBack={() => {
          setForm(null)
          if (onboarding && stage === 'account')
            run(() => session.saveDraft({ stage: 'appearance' }))
        }}
      />
    )
  else if (onboarding)
    content = (
      <View style={{ gap: 12 }}>
        <AppText variant="caption">{stage === 'team' ? 'STEP 1 OF 3' : 'STEP 2 OF 3'}</AppText>
        <AppText variant="heading">
          {stage === 'team' ? 'Who do you root for?' : 'Make it yours'}
        </AppText>
        <AppText variant="muted">
          {stage === 'team'
            ? 'Choose a favorite team, or decide later.'
            : 'Choose your appearance. You can change it anytime in Profile.'}
        </AppText>
        {stage === 'team' ? (
          <TeamPicker
            value={preferences.guestTeamId}
            disabled={busy}
            onChange={(guestTeamId) => run(() => session.saveDraft({ guestTeamId }))}
          />
        ) : (
          <AppearancePicker />
        )}
        <AuthButton
          label="Continue"
          disabled={busy}
          onPress={() =>
            run(() => session.saveDraft({ stage: stage === 'team' ? 'appearance' : 'account' }))
          }
        />
        <AuthButton
          secondary
          label="Skip for now"
          disabled={busy}
          onPress={() =>
            run(() =>
              session.saveDraft(
                stage === 'team'
                  ? { stage: 'appearance', guestTeamId: null }
                  : { stage: 'account' },
              ),
            )
          }
        />
        {stage === 'appearance' && (
          <AuthButton
            secondary
            label="Back"
            disabled={busy}
            onPress={() => run(() => session.saveDraft({ stage: 'team' }))}
          />
        )}
        <AuthButton
          secondary
          label="Already have an account? Sign in"
          disabled={busy}
          onPress={() => setForm('login')}
        />
      </View>
    )
  else
    content = (
      <View style={{ gap: 12 }}>
        <AppText variant="heading">Your game. Your team.</AppText>
        <AppText variant="muted">
          Sign in to save your favorite team, or explore baseball as a guest.
        </AppText>
        <AuthFeedback error={sessionError} />
        <AuthButton label="Sign in" onPress={() => setForm('login')} />
        <AuthButton secondary label="Create an account" onPress={() => setForm('signup')} />
        <AuthButton
          secondary
          label="Continue as guest"
          disabled={busy}
          onPress={() => run(session.continueAsGuest)}
        />
      </View>
    )
  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
            <View style={styles.brand}>
              <AppText variant="title">DIAMOND METRICS</AppText>
              <AppText variant="muted">A closer look at baseball.</AppText>
            </View>
            <Surface style={styles.card}>
              {content}
              <AuthFeedback busy={busy} error={error} />
            </Surface>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Screen>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: theme.spacing.lg,
      width: '100%',
      maxWidth: 540,
      alignSelf: 'center',
      gap: theme.spacing.xl,
    },
    brand: { gap: theme.spacing.sm, paddingHorizontal: theme.spacing.sm },
    card: { padding: theme.spacing.lg, gap: theme.spacing.md },
  })
