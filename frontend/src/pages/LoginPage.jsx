import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Seo from '../components/Seo'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const auth = await login(form.email.trim(), form.password)
      const fallback = auth.role === 'ADMIN' ? '/admin' : '/app'
      const from = location.state?.from
      const redirectTo =
        from && !from.startsWith('/login') && !from.startsWith('/register')
          ? from
          : fallback
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-shell narrow auth-page">
      <Seo
        title="Sign in"
        description="Sign in to Steins to book meeting suites, pay securely, and manage your reservations."
        path="/login"
      />


      <header className="page-hero">
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in</h1>
        <p>Log in to reserve suites and manage your bookings.</p>
      </header>

      <form className="luxury-form booking-form" onSubmit={handleSubmit}>
        <label>
          <span>Email</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@email.com"
          />
        </label>
        <label>
          <span>Password</span>
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
        </label>
        <button type="submit" className="btn gold" disabled={saving}>
          {saving ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      {error && <p className="alert error">{error}</p>}

      <p className="auth-switch">
        New to Steins? <Link to="/register">Create an account</Link>
      </p>
      <p className="muted auth-hint">
        Demo guest: guest@steins.hotel / guest123 · Admin: admin@steins.hotel / admin123
      </p>
    </div>
  )
}
