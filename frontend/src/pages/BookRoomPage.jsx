import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { bookingsApi, paymentsApi, roomsApi } from '../api'
import LoadingState from '../components/LoadingState'
import PaymentPicker, {
  paymentDetailsFromForm,
  validatePayment,
} from '../components/PaymentPicker'
import { useAuth } from '../context/AuthContext'
import { presentRoom } from '../data/roomPresentation'

const emptyForm = {
  roomId: '',
  meetingTitle: '',
  date: '',
  startTime: '09:00',
  endTime: '10:00',
  paymentMethod: 'CARD',
  cardNumber: '',
  phonePe: '',
  upiId: '',
  bank: '',
}

export default function BookRoomPage() {
  const { user, isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()
  const [rooms, setRooms] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [gateway, setGateway] = useState(null)

  useEffect(() => {
    paymentsApi.gatewayStatus().then(setGateway).catch(() => setGateway(null))
  }, [])

  useEffect(() => {
    roomsApi
      .list()
      .then((data) => {
        setRooms(data)
        const preferred = searchParams.get('roomId')
        const date = searchParams.get('date') || ''
        const initialRoom =
          preferred && data.some((room) => String(room.id) === String(preferred))
            ? preferred
            : data[0]
              ? String(data[0].id)
              : ''
        setForm((prev) => ({
          ...prev,
          roomId: initialRoom,
          date: date || prev.date,
        }))
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingRooms(false))
  }, [searchParams])

  const selectedRoom = useMemo(
    () => rooms.find((room) => String(room.id) === String(form.roomId)),
    [rooms, form.roomId],
  )

  const amount = selectedRoom
    ? presentRoom(selectedRoom, rooms.findIndex((r) => r.id === selectedRoom.id)).rate
    : 0

  async function handleSubmit(event) {
    event.preventDefault()
    if (!isAuthenticated) return

    const paymentError = validatePayment(form)
    if (paymentError) {
      setError(paymentError)
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const booking = await bookingsApi.create({
        roomId: Number(form.roomId),
        meetingTitle: form.meetingTitle.trim(),
        date: form.date,
        startTime: form.startTime.length === 5 ? `${form.startTime}:00` : form.startTime,
        endTime: form.endTime.length === 5 ? `${form.endTime}:00` : form.endTime,
        paymentMethod: form.paymentMethod,
        paymentDetails: paymentDetailsFromForm(form),
      })
      setSuccess(
        `Reserved and paid via ${booking.paymentMethod}. Ref ${booking.paymentReference} · $${booking.amount}`,
      )
      setForm((prev) => ({
        ...emptyForm,
        roomId: prev.roomId,
        paymentMethod: 'CARD',
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="page-shell narrow">
        <header className="page-hero">
          <p className="eyebrow">Reserve</p>
          <h1>Sign in to book</h1>
          <p>Create an account or log in to pay and confirm a suite.</p>
        </header>
        <div className="auth-gate">
          <Link className="btn gold" to="/login" state={{ from: '/app/book' }}>
            Sign in
          </Link>
          <Link className="btn ghost" to="/register">
            Create account
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-shell narrow">
      <header className="page-hero">
        <p className="eyebrow">Reserve</p>
        <h1>Book a suite</h1>
        <p>
          Booking as <strong>{user.fullName}</strong>. Choose a room and complete payment.
        </p>
      </header>

      {loadingRooms ? (
        <LoadingState label="Loading suites…" />
      ) : (
        <form className="luxury-form booking-form" onSubmit={handleSubmit}>
          <label>
            <span>Available room</span>
            <select
              required
              value={form.roomId}
              onChange={(e) => setForm({ ...form, roomId: e.target.value })}
            >
              {rooms.length === 0 && <option value="">No rooms available</option>}
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} — floor {room.floor} · {room.capacity} guests
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Meeting title</span>
            <input
              required
              value={form.meetingTitle}
              onChange={(e) => setForm({ ...form, meetingTitle: e.target.value })}
              placeholder="Board review"
            />
          </label>

          <label>
            <span>Date</span>
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </label>

          <div className="form-row">
            <label>
              <span>Start time</span>
              <input
                required
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </label>
            <label>
              <span>End time</span>
              <input
                required
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </label>
          </div>

          <PaymentPicker form={form} setForm={setForm} amount={amount} gateway={gateway} />

          <button type="submit" className="btn gold" disabled={saving || rooms.length === 0}>
            {saving ? 'Processing payment…' : `Pay $${amount} & confirm`}
          </button>
        </form>
      )}

      {error && <p className="alert error">{error}</p>}
      {success && <p className="alert success">{success}</p>}
    </div>
  )
}
