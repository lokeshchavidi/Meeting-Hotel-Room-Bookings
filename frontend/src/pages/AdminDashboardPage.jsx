import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../api'
import LoadingState from '../components/LoadingState'

const STATUS_FILTERS = ['ALL', 'CONFIRMED', 'CANCELLED', 'COMPLETED']

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [dash, list] = await Promise.all([
        adminApi.dashboard(),
        adminApi.bookings(filter === 'ALL' ? null : filter),
      ])
      setStats(dash)
      setBookings(list)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filter])

  async function changeStatus(id, status) {
    setError('')
    try {
      await adminApi.updateStatus(id, status)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page-shell">
      <header className="page-hero schedule-hero">
        <div>
          <p className="eyebrow">Administration</p>
          <h1>Booking dashboard</h1>
          <p>Monitor reservations, payments, and booking status across Steins.</p>
        </div>
        <Link className="btn gold" to="/admin/payment-gateway">
          Payment gateway
        </Link>
      </header>

      {error && <p className="alert error">{error}</p>}

      {loading && !stats ? (
        <LoadingState label="Loading dashboard…" />
      ) : (
        <>
          <div className="stats-grid">
            <article className="stat-card">
              <span>Total bookings</span>
              <strong>{stats?.totalBookings ?? 0}</strong>
            </article>
            <article className="stat-card">
              <span>Confirmed</span>
              <strong>{stats?.confirmed ?? 0}</strong>
            </article>
            <article className="stat-card">
              <span>Today</span>
              <strong>{stats?.todayBookings ?? 0}</strong>
            </article>
            <article className="stat-card">
              <span>Revenue</span>
              <strong>${Number(stats?.revenue || 0).toFixed(0)}</strong>
            </article>
          </div>

          <div className="admin-toolbar">
            <div className="filter-pills">
              {STATUS_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={filter === item ? 'pill is-active' : 'pill'}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="table-shell admin-table-shell">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>When</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="muted">
                      No bookings for this filter.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <strong>{booking.bookedBy}</strong>
                        <div className="muted small">{booking.meetingTitle}</div>
                      </td>
                      <td>{booking.roomName}</td>
                      <td>
                        {booking.date}
                        <div className="muted small">
                          {booking.startTime?.slice(0, 5)}–{booking.endTime?.slice(0, 5)}
                        </div>
                      </td>
                      <td>
                        {booking.paymentMethod || '—'}
                        <div className="muted small">
                          {booking.amount != null ? `$${booking.amount}` : ''}{' '}
                          {booking.paymentReference || ''}
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${booking.status?.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          {booking.status !== 'CONFIRMED' && (
                            <button
                              type="button"
                              className="btn sm ghost"
                              onClick={() => changeStatus(booking.id, 'CONFIRMED')}
                            >
                              Confirm
                            </button>
                          )}
                          {booking.status !== 'COMPLETED' && (
                            <button
                              type="button"
                              className="btn sm ghost"
                              onClick={() => changeStatus(booking.id, 'COMPLETED')}
                            >
                              Complete
                            </button>
                          )}
                          {booking.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              className="btn sm ghost danger"
                              onClick={() => changeStatus(booking.id, 'CANCELLED')}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
