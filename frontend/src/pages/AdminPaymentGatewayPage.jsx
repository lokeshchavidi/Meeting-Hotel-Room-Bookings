import { useEffect, useState } from 'react'
import { adminApi } from '../api'
import LoadingState from '../components/LoadingState'

const emptyForm = {
  enabled: false,
  mode: 'TEST',
  keyId: '',
  keySecret: '',
  webhookSecret: '',
  merchantName: '',
  merchantEmail: '',
  accountId: '',
  currency: 'INR',
  companyName: 'Steins',
  websiteUrl: '',
  callbackUrl: '',
  supportPhone: '',
  notes: '',
}

export default function AdminPaymentGatewayPage() {
  const [form, setForm] = useState(emptyForm)
  const [meta, setMeta] = useState({ connected: false, keySecretSet: false, webhookSecretSet: false })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    adminApi
      .getPaymentGateway()
      .then((data) => {
        setForm({
          enabled: data.enabled ?? false,
          mode: data.mode || 'TEST',
          keyId: data.keyId || '',
          keySecret: '',
          webhookSecret: '',
          merchantName: data.merchantName || '',
          merchantEmail: data.merchantEmail || '',
          accountId: data.accountId || '',
          currency: data.currency || 'INR',
          companyName: data.companyName || 'Steins',
          websiteUrl: data.websiteUrl || '',
          callbackUrl: data.callbackUrl || '',
          supportPhone: data.supportPhone || '',
          notes: data.notes || '',
        })
        setMeta({
          connected: !!data.connected,
          keySecretSet: !!data.keySecretSet,
          webhookSecretSet: !!data.webhookSecretSet,
          keySecretMasked: data.keySecretMasked || '',
        })
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const saved = await adminApi.savePaymentGateway(form)
      setSuccess(
        saved.connected
          ? 'Razorpay connected and saved. Checkout can use this gateway when enabled.'
          : 'Settings saved. Enable the gateway and ensure Key ID + Secret are set to connect.',
      )
      setMeta({
        connected: !!saved.connected,
        keySecretSet: !!saved.keySecretSet,
        webhookSecretSet: !!saved.webhookSecretSet,
        keySecretMasked: saved.keySecretMasked || '',
      })
      setForm((prev) => ({ ...prev, keySecret: '', webhookSecret: '' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="page-shell">
        <LoadingState label="Loading payment gateway…" />
      </div>
    )
  }

  return (
    <div className="page-shell narrow gateway-page">
      <header className="page-hero">
        <p className="eyebrow">Integrations</p>
        <h1>Payment gateway</h1>
        <p>
          Purchase Razorpay, then paste your dashboard credentials here to connect Steins
          bookings to live or test payments.
        </p>
      </header>

      <div className={`gateway-status ${meta.connected ? 'is-connected' : ''}`}>
        <div>
          <strong>{meta.connected ? 'Connected' : 'Not connected'}</strong>
          <p className="muted">
            Provider: Razorpay · Mode: {form.mode}
            {meta.keySecretSet ? ` · Secret ${meta.keySecretMasked || 'saved'}` : ' · Secret missing'}
          </p>
        </div>
        <a
          className="btn ghost sm"
          href="https://dashboard.razorpay.com/app/keys"
          target="_blank"
          rel="noreferrer"
        >
          Open Razorpay dashboard
        </a>
      </div>

      <ol className="gateway-steps">
        <li>Create / log in to your Razorpay account and complete KYC if going live.</li>
        <li>Open Settings → API Keys and generate Key ID + Key Secret (Test or Live).</li>
        <li>Optional: create a Webhook and copy the webhook secret.</li>
        <li>Paste the values below, enable the gateway, and save.</li>
      </ol>

      <form className="luxury-form booking-form gateway-form" onSubmit={handleSubmit}>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
          />
          <span>Enable Razorpay for bookings</span>
        </label>

        <div className="form-row">
          <label>
            <span>Mode</span>
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
            >
              <option value="TEST">TEST (rzp_test_…)</option>
              <option value="LIVE">LIVE (rzp_live_…)</option>
            </select>
          </label>
          <label>
            <span>Currency</span>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            >
              <option value="INR">INR</option>
              <option value="USD">USD</option>
            </select>
          </label>
        </div>

        <label>
          <span>Key ID *</span>
          <input
            required
            value={form.keyId}
            onChange={(e) => setForm({ ...form, keyId: e.target.value })}
            placeholder="rzp_test_xxxxxxxxxxxx"
          />
        </label>

        <label>
          <span>Key Secret * {meta.keySecretSet ? '(leave blank to keep saved secret)' : ''}</span>
          <input
            type="password"
            value={form.keySecret}
            onChange={(e) => setForm({ ...form, keySecret: e.target.value })}
            placeholder={meta.keySecretSet ? '•••••••• (unchanged if empty)' : 'Enter Key Secret'}
            autoComplete="new-password"
          />
        </label>

        <label>
          <span>Webhook secret {meta.webhookSecretSet ? '(saved — leave blank to keep)' : '(optional)'}</span>
          <input
            type="password"
            value={form.webhookSecret}
            onChange={(e) => setForm({ ...form, webhookSecret: e.target.value })}
            placeholder="whsec_… or Razorpay webhook secret"
            autoComplete="new-password"
          />
        </label>

        <div className="form-row">
          <label>
            <span>Merchant / business name *</span>
            <input
              required
              value={form.merchantName}
              onChange={(e) => setForm({ ...form, merchantName: e.target.value })}
              placeholder="Steins Meetings"
            />
          </label>
          <label>
            <span>Merchant email *</span>
            <input
              required
              type="email"
              value={form.merchantEmail}
              onChange={(e) => setForm({ ...form, merchantEmail: e.target.value })}
              placeholder="payments@steins.hotel"
            />
          </label>
        </div>

        <div className="form-row">
          <label>
            <span>Company name</span>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Steins"
            />
          </label>
          <label>
            <span>Razorpay account / merchant ID</span>
            <input
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
              placeholder="Optional account id"
            />
          </label>
        </div>

        <div className="form-row">
          <label>
            <span>Website URL</span>
            <input
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              placeholder="https://your-domain.com"
            />
          </label>
          <label>
            <span>Support phone</span>
            <input
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              placeholder="+91 …"
            />
          </label>
        </div>

        <label>
          <span>Payment callback / success URL</span>
          <input
            value={form.callbackUrl}
            onChange={(e) => setForm({ ...form, callbackUrl: e.target.value })}
            placeholder="https://your-domain.com/app/bookings"
          />
        </label>

        <label>
          <span>Internal notes</span>
          <input
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Who purchased the account, plan, etc."
          />
        </label>

        <button type="submit" className="btn gold" disabled={saving}>
          {saving ? 'Saving…' : 'Save & connect Razorpay'}
        </button>
      </form>

      {error && <p className="alert error">{error}</p>}
      {success && <p className="alert success">{success}</p>}
    </div>
  )
}
