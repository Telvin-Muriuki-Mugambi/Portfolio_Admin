import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import '../styles/pages/login.css'

export default function Login({ onAuthenticated, initializationError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    setIsSubmitting(true)
    try {
      await login({ email: email.trim(), password })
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
            <h1 id="auth-heading">Sign in</h1>
            <p>
              Enter your credentials to manage projects, writing, and inquiries.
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
                <button
                  className="auth-text-button"
                  type="button"
                  onClick={() => setNotice('Password reset is not configured. Contact the site administrator.')}
                >
                  Forgot password?
                </button>
              </span>
              <span className="auth-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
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

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait…' : 'Sign in'}
            </button>
          </form>
          <p className="auth-switch">Admin accounts are created by the backend seed script.</p>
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
