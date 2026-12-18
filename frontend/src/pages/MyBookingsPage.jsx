import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingsApi } from '../api'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'

function isPastBooking(booking) {
  const end = new Date(`${booking.date}T${booking.endTime}`)
  return end <= new Date()
}

function formatWhen(booking) {
  return `${booking.date} · ${booking.startTime.slice(0, 5)}–${booking.endTime.slice(0, 5)}`
}

export default function MyBookingsPage() {
  const { isAuthenticated, user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await bookingsApi.mine()
      setBookings(data)
    } catch (err) {
      setError(err.message)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) load()
  }, [isAuthenticated])

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel "${booking.meetingTitle}"?`)) return
    setError('')
    try {
      await bookingsApi.cancel(booking.id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const upcoming = useMemo(
    () => bookings.filter((b) => !isPastBooking(b) && b.status !== 'CANCELLED'),
    [bookings],
  )
  const past = useMemo(
    () => bookings.filter((b) => isPastBooking(b) || b.status === 'CANCELLED'),
    [bookings],
  )

  if (!isAuthenticated) {
    return (
      <div className="page-shell narrow">
        <header className="page-hero">
          <p className="eyebrow">Guest</p>
          <h1>My bookings</h1>
          <p>Sign in to view and cancel your reservations.</p>
        </header>
        <div className="auth-gate">
          <Link className="btn gold" to="/login" state={{ from: '/my-bookings' }}>
            Sign in
          </Link>
          <Link className="btn ghost" to="/register">
            Register
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-shell narrow">
      <header className="page-hero">
        <p className="eyebrow">Guest</p>
        <h1>My bookings</h1>
        <p>Reservations for {user.fullName}.</p>
      </header>

      {error && <p className="alert error">{error}</p>}
      {loading && <LoadingState label="Fetching your bookings…" />}

      {!loading && (
        <>
          <h2 className="subhead">Upcoming</h2>
          {upcoming.length === 0 ? (
            <p className="muted">No upcoming bookings. <Link to="/app/book">Book a suite</Link></p>
          ) : (
            <div className="booking-list">
              {upcoming.map((booking) => (
                <article key={booking.id} className="booking-item">
                  <div>
                    <h3>{booking.meetingTitle}</h3>
                    <p>
                      {booking.roomName} · {formatWhen(booking)}
                    </p>
                    <p className="muted small">
                      {booking.status} · {booking.paymentMethod} · ${booking.amount} ·{' '}
                      {booking.paymentReference}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn ghost sm danger"
                    onClick={() => handleCancel(booking)}
                  >
                    Cancel
                  </button>
                </article>
              ))}
            </div>
          )}

          {past.length > 0 && (
            <>
              <h2 className="subhead">Past / cancelled</h2>
              <div className="booking-list">
                {past.map((booking) => (
                  <article key={booking.id} className="booking-item is-past">
                    <div>
                      <h3>{booking.meetingTitle}</h3>
                      <p>
                        {booking.roomName} · {formatWhen(booking)}
                      </p>
                      <p className="muted small">{booking.status}</p>
                    </div>
                    <span className="chip">
                      {booking.status === 'CANCELLED' ? 'Cancelled' : 'Cannot cancel'}
                    </span>
                  </article>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
