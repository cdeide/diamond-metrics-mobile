import React, { useState } from 'react'
import { View } from 'react-native'
import { AppText } from '../themed'
import { AuthButton, AuthFeedback, AuthField } from './controls'
import { useAuth } from '../../auth/auth-context'

export default function AccountForm({ initialMode = 'login', action, accountStep, onBack }) {
  const { session } = useAuth()
  const [mode, setMode] = useState(initialMode)
  const [identifier, setIdentifier] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const { busy, error, setError, run } = action
  const signup = mode === 'signup'
  const submit = () =>
    run(
      async () => {
        if (!identifier.trim() || !password) throw new Error('Enter your sign-in details.')
        if (signup) {
          if (!/^[a-zA-Z0-9_.]{3,30}$/.test(identifier.trim()))
            throw new Error('Use 3–30 letters, numbers, periods, or underscores for your username.')
          if (!email.trim()) throw new Error('Enter your email address.')
          if (password.length < 15 || password.length > 128)
            throw new Error('Use a password with 15–128 characters.')
          if (password !== confirmation) throw new Error('Passwords do not match.')
          await session.signUp({ username: identifier.trim(), email: email.trim(), password })
        } else await session.signIn(identifier, password)
        setPassword('')
        setConfirmation('')
      },
      (failure) => {
        if (failure.accountCreated) {
          setMode('login')
          setPassword('')
          setConfirmation('')
        }
      },
    )
  const guestButton = (
    <AuthButton
      secondary
      compact={accountStep}
      label="Continue as guest"
      disabled={busy}
      onPress={() => run(() => session.continueAsGuest())}
    />
  )
  return (
    <View style={{ gap: 8 }}>
      <AppText variant="heading">{signup ? 'Create your account' : 'Welcome back'}</AppText>
      {!accountStep && (
        <AppText variant="muted">
          {signup
            ? 'Keep your favorite team and players with you across devices.'
            : 'Sign in with your username or email.'}
        </AppText>
      )}
      <AuthField
        label={signup ? 'Username' : 'Username or email'}
        value={identifier}
        onChangeText={setIdentifier}
        autoComplete="username"
        editable={!busy}
      />
      {signup && (
        <AuthField
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoComplete="email"
          editable={!busy}
        />
      )}
      <AuthField
        label="Password"
        password
        value={password}
        onChangeText={setPassword}
        autoComplete={signup ? 'new-password' : 'current-password'}
        editable={!busy}
        onSubmitEditing={!signup ? submit : undefined}
      />
      {signup && (
        <>
          <AppText variant="caption">
            Use 15–128 characters. A memorable passphrase works well.
          </AppText>
          <AuthField
            label="Confirm password"
            password
            value={confirmation}
            onChangeText={setConfirmation}
            autoComplete="new-password"
            editable={!busy}
            onSubmitEditing={submit}
          />
        </>
      )}
      <AuthFeedback busy={busy} error={error} />
      <AuthButton label={signup ? 'Create account' : 'Sign in'} disabled={busy} onPress={submit} />
      {accountStep && guestButton}
      <AuthButton
        secondary
        compact={accountStep}
        label={signup ? 'Already have an account? Sign in' : 'New here? Create an account'}
        disabled={busy}
        onPress={() => {
          setMode(signup ? 'login' : 'signup')
          setError(null)
          setPassword('')
          setConfirmation('')
        }}
      />
      {!accountStep && guestButton}
      {onBack && <AuthButton secondary label="Back" disabled={busy} onPress={onBack} />}
    </View>
  )
}
