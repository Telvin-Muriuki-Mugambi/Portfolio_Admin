import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import '../styles/pages/login.css'

export default function Login({ onAuthenticated, initializationError }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login, signup } = useAuth()
  const isSignup = mode === 'signup'

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setNotice('')
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    if (isSignup && password !== confirmation) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      if (isSignup) {
        await signup({ name: name.trim(), email: email.trim(), password })
      } else {
        await login({ email: email.trim(), password })
      }
      onAuthenticated()
    } catch (requestError) {
      setError(requestError.message || 'Unable to authenticate. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <main className="auth-content">
        <header className="auth-brand">
          <a
            href="https://telvin-muriuki-mugambi.github.io/Muriuki_Telvin_Davis_Mugambi_Portfolio/"
            className="auth-brand-name"
          >
            Telvin Muriuki
          </a>
          <span className="auth-brand-label">ADMIN</span>
        </header>

        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-intro">
            <span className="auth-eyebrow">STUDIO ACCESS</span>
            <h1 id="auth-heading">{isSignup ? 'Create admin account' : 'Sign in'}</h1>
            <p>
              {isSignup
                ? 'Set up the initial account to manage your portfolio.'
                : 'Enter your credentials to manage projects, writing, and inquiries.'}
            </p>
          </div>

          {initializationError && (
            <p className="auth-message auth-message-error" role="alert">
              Session verification failed: {initializationError}
            </p>
          )}
          {error && <p className="auth-message auth-message-error" role="alert">{error}</p>}
          {notice && <p className="auth-message" role="status">{notice}</p>}

          <form className="auth-form" onSubmit={submit}>
            {isSignup && (
              <label className="auth-field">
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                />
              </label>
            )}

            <label className="auth-field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="auth-field">
              <span className="auth-label-row">
                <span>Password</span>
                {!isSignup && (
                  <button
                    className="auth-text-button"
                    type="button"
                    onClick={() => setNotice('Password reset is not configured. Contact the site administrator.')}
                  >
                    Forgot password?
                  </button>
                )}
              </span>
              <span className="auth-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isSignup ? 'Create a password' : 'Enter your password'}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </span>
            </label>

            {isSignup && (
              <label className="auth-field">
                <span>Confirm password</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmation"
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  placeholder="Re-enter your password"
                  required
                />
              </label>
            )}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? 'Already have an account?' : 'Setting up the admin account?'}
            {' '}
            <button
              className="auth-text-button"
              type="button"
              onClick={() => changeMode(isSignup ? 'login' : 'signup')}
            >
              {isSignup ? 'Sign in' : 'Create the first admin account'}
            </button>
          </p>
        </section>

        <footer className="auth-footer">
          <a href="https://telvin-muriuki-mugambi.github.io/Muriuki_Telvin_Davis_Mugambi_Portfolio/">
            ← Back to public portfolio
          </a>
          <span>© 2026</span>
        </footer>
      </main>
    </div>
  )
}
