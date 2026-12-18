import { PAYMENT_METHODS } from '../data/paymentMethods'

const QR_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#f7f4ef"/>
  <rect x="16" y="16" width="48" height="48" fill="#0b1c2c"/>
  <rect x="116" y="16" width="48" height="48" fill="#0b1c2c"/>
  <rect x="16" y="116" width="48" height="48" fill="#0b1c2c"/>
  <rect x="28" y="28" width="24" height="24" fill="#c6a75e"/>
  <rect x="128" y="28" width="24" height="24" fill="#c6a75e"/>
  <rect x="28" y="128" width="24" height="24" fill="#c6a75e"/>
  <rect x="80" y="80" width="20" height="20" fill="#0b1c2c"/>
  <rect x="110" y="90" width="12" height="12" fill="#0b1c2c"/>
  <rect x="90" y="110" width="12" height="12" fill="#0b1c2c"/>
  <text x="90" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#667284">Steins Pay QR</text>
</svg>`)

export default function PaymentPicker({ form, setForm, amount, gateway }) {
  const method = form.paymentMethod
  const razorpayReady = !!gateway?.enabled

  const methods = PAYMENT_METHODS.filter((item) => !item.requiresGateway || razorpayReady)

  return (
    <div className="payment-box">
      <div className="payment-head">
        <h3>Payment</h3>
        <p className="amount-tag">${amount}</p>
      </div>
      <p className="muted">
        Card, PhonePe, QR, UPI, net banking
        {razorpayReady ? `, or Razorpay (${gateway.mode})` : ''}.
      </p>

      <div className="pay-methods pay-methods-5">
        {methods.map((item) => (
          <label
            key={item.id}
            className={method === item.id ? 'pay-option is-active' : 'pay-option'}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={item.id}
              checked={method === item.id}
              onChange={() => setForm({ ...form, paymentMethod: item.id })}
            />
            <span>
              <strong>{item.label}</strong>
              <small>{item.hint}</small>
            </span>
          </label>
        ))}
      </div>

      {method === 'CARD' && (
        <label>
          <span>Card number</span>
          <input
            required
            value={form.cardNumber}
            onChange={(e) => setForm({ ...form, cardNumber: e.target.value })}
            placeholder="4111 1111 1111 1111"
          />
        </label>
      )}

      {method === 'PHONEPE' && (
        <label>
          <span>PhonePe mobile number</span>
          <input
            required
            value={form.phonePe}
            onChange={(e) => setForm({ ...form, phonePe: e.target.value })}
            placeholder="10-digit mobile linked to PhonePe"
          />
        </label>
      )}

      {method === 'QR' && (
        <div className="qr-pay">
          <img src={QR_PLACEHOLDER} alt="Payment QR code" className="qr-image" />
          <p className="muted">Scan this QR with any UPI app to pay ${amount}. Demo mode confirms instantly.</p>
        </div>
      )}

      {method === 'UPI' && (
        <label>
          <span>UPI ID</span>
          <input
            required
            value={form.upiId}
            onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            placeholder="name@upi"
          />
        </label>
      )}

      {method === 'NET_BANKING' && (
        <label>
          <span>Bank</span>
          <select
            required
            value={form.bank}
            onChange={(e) => setForm({ ...form, bank: e.target.value })}
          >
            <option value="">Select your bank</option>
            <option value="HDFC">HDFC Bank</option>
            <option value="ICICI">ICICI Bank</option>
            <option value="SBI">State Bank of India</option>
            <option value="AXIS">Axis Bank</option>
            <option value="OTHER">Other</option>
          </select>
        </label>
      )}

      {method === 'RAZORPAY' && (
        <p className="muted">
          Paying via Razorpay ({gateway?.keyId}). Merchant: {gateway?.merchantName || 'Steins'}.
          Demo checkout confirms after save — replace with Razorpay Checkout.js when going live.
        </p>
      )}
    </div>
  )
}

export function validatePayment(form) {
  if (form.paymentMethod === 'CARD' && form.cardNumber.replace(/\s/g, '').length < 12) {
    return 'Enter a valid card number'
  }
  if (form.paymentMethod === 'PHONEPE' && form.phonePe.replace(/\D/g, '').length < 10) {
    return 'Enter a valid PhonePe mobile number'
  }
  if (form.paymentMethod === 'UPI' && !form.upiId.includes('@')) {
    return 'Enter a valid UPI ID'
  }
  if (form.paymentMethod === 'NET_BANKING' && !form.bank) {
    return 'Select your bank for net banking'
  }
  return ''
}

export function paymentDetailsFromForm(form) {
  switch (form.paymentMethod) {
    case 'CARD':
      return `CARD-****${form.cardNumber.slice(-4)}`
    case 'PHONEPE':
      return `PHONEPE-${form.phonePe}`
    case 'QR':
      return 'QR-SCAN'
    case 'UPI':
      return form.upiId
    case 'NET_BANKING':
      return `NET-${form.bank}`
    case 'RAZORPAY':
      return 'RAZORPAY-CHECKOUT'
    default:
      return form.paymentMethod
  }
}
