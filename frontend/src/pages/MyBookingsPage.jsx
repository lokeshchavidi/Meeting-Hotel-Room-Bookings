import { useEffect, useMemo, useState } from 'react'
import { bookingsApi } from '../api'

function isPastBooking(booking) {
  const end = new Date(`${booking.date}T${booking.endTime}`)
  return end <= new Date()
}

function formatWhen(booking) {
  return `${booking.date} · ${booking.startTime.slice(0, 5)}–${booking.endTime.slice(0, 5)}`
}

export default function MyBookingsPage() {
  const [name, setName] = useState('')
  const [bookers, setBookers] = useState([])
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [queried, setQueried] = useState(false)

  useEffect(() => {
    bookingsApi.bookers().then(setBookers).catch(() => {})
  }, [])

  async function loadFor(person) {
    const trimmed = person.trim()
    if (!trimmed) return
    setLoading(true)
    setError('')
    setQueried(true)
    try {
      const data = await bookingsApi.byBookedBy(trimmed)
      setBookings(data)
    } catch (err) {
      setError(err.message)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    loadFor(name)
  }

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel "${booking.meetingTitle}"?`)) return
    setError('')
    try {
      await bookingsApi.cancel(booking.id)
      await loadFor(name)
      const updatedBookers = await bookingsApi.bookers()
      setBookers(updatedBookers)
    } catch (err) {
      setError(err.message)
    }
  }

  const upcoming = useMemo(
    () => bookings.filter((b) => !isPastBooking(b)),
    [bookings],
  )
  const past = useMemo(
    () => bookings.filter((b) => isPastBooking(b)),
    [bookings],
  )

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h1>My bookings</h1>
          <p>Enter your name or pick from previous bookers to see upcoming bookings.</p>
        </div>
      </div>

      <form className="lookup-form" onSubmit={handleSubmit}>
        <label>
          Your name
          <input
            list="booker-list"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Type or pick a name"
            required
          />
          <datalist id="booker-list">
            {bookers.map((booker) => (
              <option key={booker} value={booker} />
            ))}
          </datalist>
        </label>
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'Loading…' : 'Show bookings'}
        </button>
      </form>

      {error && <p className="banner error">{error}</p>}

      {queried && !loading && (
        <>
          <h2 className="section-title">Upcoming</h2>
          {upcoming.length === 0 ? (
            <p className="muted">No upcoming bookings.</p>
          ) : (
            <ul className="booking-list">
              {upcoming.map((booking) => (
                <li key={booking.id}>
                  <div>
                    <strong>{booking.meetingTitle}</strong>
                    <p>
                      {booking.roomName} · {formatWhen(booking)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() => handleCancel(booking)}
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}

          {past.length > 0 && (
            <>
              <h2 className="section-title">Past</h2>
              <ul className="booking-list muted-list">
                {past.map((booking) => (
                  <li key={booking.id}>
                    <div>
                      <strong>{booking.meetingTitle}</strong>
                      <p>
                        {booking.roomName} · {formatWhen(booking)}
                      </p>
                    </div>
                    <span className="chip">Cannot cancel</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  )
}
