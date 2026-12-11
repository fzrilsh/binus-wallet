import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { homePathFor, useAuth } from '../auth/useAuth'
import { ErrorBanner } from '../components/ErrorBanner'
import { USE_MOCK } from '../config'

export function LoginPage() {
  const { user, login, loginNotice } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<unknown>(null)

  // Sudah login? Langsung ke halaman utama sesuai role.
  if (user) return <Navigate to={homePathFor(user)} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const loggedIn = await login(username, password)
      navigate(homePathFor(loggedIn), { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <form className="card login-card" onSubmit={handleSubmit}>
        <h1>Dompet Digital Kampus</h1>

        {loginNotice && !error && <div className="alert alert-info">{loginNotice}</div>}
        <ErrorBanner error={error} />

        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>

        {USE_MOCK && (
          <p className="muted small">
            Mode mock. Akun: <code>andi / User123!</code> (USER), <code>kantin / User123!</code> (USER),{' '}
            <code>admin / Admin123!</code> (ADMIN)
          </p>
        )}
      </form>
    </div>
  )
}
