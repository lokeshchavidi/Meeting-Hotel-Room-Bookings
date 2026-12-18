import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Seo from '../components/Seo'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await register(form.fullName.trim(), form.email.trim(), form.password)
      navigate('/app', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-shell narrow auth-page">
      <Seo
        title="Create account"
        description="Register at Steins to book luxury meeting suites with secure payment."
        path="/register"
      />
      <header className="page-hero">
        <p className="eyebrow">Join Steins</p>
        <h1>Create account</h1>
        <p>Register to book meeting suites with secure payment.</p>
      </header>

      <form className="luxury-form booking-form" onSubmit={handleSubmit}>
        <label>
          <span>Full name</span>
          <input
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your name"
          />
        </label>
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
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="At least 6 characters"
          />
        </label>
        <button type="submit" className="btn gold" disabled={saving}>
          {saving ? 'Creating…' : 'Register & continue'}
        </button>
      </form>

      {error && <p className="alert error">{error}</p>}

      <p className="auth-switch">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </div>
  )
}
