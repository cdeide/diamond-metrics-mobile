import React, { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AppText, Screen, Surface } from '../components/themed'
import { useSplashLanding } from '../components/startup-splash'
import { AuthButton, AuthFeedback } from '../components/auth/controls'
import BrandLogo from '../components/brand-logo'
import TeamPicker from '../components/auth/team-picker'
import PlayerPicker from '../components/auth/player-picker'
import AppearancePicker from '../components/auth/appearance-picker'
import AccountForm from '../components/auth/account-form'
import { useAuth } from '../auth/auth-context'
import { useAuthAction } from '../hooks/use-auth-action'
import { useThemedStyles } from '../theme/theme-context'

const steps = {
  team: { number: 1, title: 'Who do you root for?', next: 'players' },
  players: {
    number: 2,
    title: 'Who do you follow?',
    back: 'team',
    backLabel: 'Back to team selection',
    next: 'appearance',
  },
  appearance: {
    number: 3,
    title: 'Choose your appearance',
    back: 'players',
    backLabel: 'Back to favorite players',
    next: 'account',
  },
  account: { back: 'appearance', backLabel: 'Back to appearance' },
}

export default function AuthScreen() {
  const { status, preferences, error: sessionError, session } = useAuth()
  const styles = useThemedStyles(createStyles)
  const landing = useSplashLanding()
  const [form, setForm] = useState(null)
  const action = useAuthAction()
  const { busy, error, run, setError } = action
  const stage = preferences.stage
  const onboarding = status === 'onboarding'
  const accountStep = onboarding && stage === 'account'
  const showingAccountForm = Boolean(form) || accountStep
  const step = steps[stage] || steps.team
  const showHeaderBack = accountStep || (onboarding && step.back && !form)
  const goBack = () => {
    setError(null)
    setForm(null)
    if (accountStep || !form) return run(() => session.saveDraft({ stage: step.back }))
  }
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
  else if (showingAccountForm)
    content = (
      <AccountForm
        key={form || 'signup'}
        initialMode={form || 'signup'}
        action={action}
        accountStep={accountStep}
        onBack={accountStep ? undefined : goBack}
      />
    )
  else if (onboarding)
    content = (
      <View style={{ gap: 12 }}>
        <AppText variant="caption">STEP {step.number} OF 4</AppText>
        <AppText variant="heading">{step.title}</AppText>
        {stage === 'team' ? (
          <TeamPicker
            value={preferences.guestTeamId}
            disabled={busy}
            onChange={(guestTeamId) => run(() => session.saveDraft({ stage: 'team', guestTeamId }))}
            onContinue={(guestTeamId) =>
              run(() => session.saveDraft({ stage: step.next, guestTeamId }))
            }
          />
        ) : stage === 'players' ? (
          <PlayerPicker
            teamId={preferences.guestTeamId}
            picks={preferences.guestPlayerPicks}
            disabled={busy}
            onToggle={(player, source) => run(() => session.togglePlayerPick(player, source))}
            onContinue={() => run(() => session.saveDraft({ stage: step.next }))}
          />
        ) : (
          <>
            <AppearancePicker />
            <AuthButton
              label="Continue"
              disabled={busy}
              onPress={() => run(() => session.saveDraft({ stage: 'account' }))}
            />
          </>
        )}
        {stage !== 'players' && (
          <AuthButton
            secondary
            compact
            label="Skip for now"
            disabled={busy}
            onPress={() =>
              run(() =>
                session.saveDraft(
                  stage === 'team' ? { stage: step.next, guestTeamId: null } : { stage: step.next },
                ),
              )
            }
          />
        )}
        <AuthButton
          secondary
          compact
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
  const header = (
    <View style={styles.brand}>
      {showHeaderBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={step.backLabel}
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={goBack}
          style={({ pressed }) => [styles.back, (pressed || busy) && styles.dim]}
        >
          <Ionicons name="chevron-back" size={24} style={styles.backIcon} />
        </Pressable>
      )}
      <View
        ref={landing}
        collapsable={false}
        style={{ width: 72, height: 72, opacity: landing ? 0 : 1 }}
      >
        <BrandLogo size={72} />
      </View>
    </View>
  )
  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {accountStep ? (
            <View style={[styles.container, styles.accountLayout]}>
              {header}
              <Surface style={styles.accountCard}>
                <ScrollView
                  style={styles.accountScroll}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.card}
                >
                  {content}
                </ScrollView>
              </Surface>
            </View>
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.container}
            >
              {header}
              <Surface style={styles.card}>
                {content}
                {!showingAccountForm && <AuthFeedback busy={busy} error={error} />}
              </Surface>
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Screen>
  )
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      justifyContent: 'flex-start',
      padding: theme.spacing.lg,
      width: '100%',
      maxWidth: 540,
      alignSelf: 'center',
      gap: theme.spacing.xl,
    },
    accountLayout: { flex: 1, minHeight: 0 },
    accountCard: { flex: 1, minHeight: 0, overflow: 'hidden' },
    accountScroll: { flex: 1 },
    brand: { alignItems: 'center', justifyContent: 'center' },
    back: {
      position: 'absolute',
      left: theme.spacing.sm,
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
    },
    backIcon: { color: theme.colors.text },
    dim: { opacity: 0.6 },
    card: { padding: theme.spacing.lg, gap: theme.spacing.md },
  })
