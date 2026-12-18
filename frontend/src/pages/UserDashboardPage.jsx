import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingsApi, roomsApi } from '../api'
import LoadingState from '../components/LoadingState'
import { useAuth } from '../context/AuthContext'
import { presentRoom } from '../data/roomPresentation'

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export default function UserDashboardPage() {
  const { user } = useAuth()
  const [rooms, setRooms] = useState([])
  const [date, setDate] = useState(todayIso())
  const [schedule, setSchedule] = useState({ bookingsByRoom: {} })
  const [myCount, setMyCount] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([roomsApi.list(), bookingsApi.mine(), bookingsApi.byDate(date)])
      .then(([roomList, mine, day]) => {
        setRooms(roomList)
        setMyCount(mine.filter((b) => b.status === 'CONFIRMED').length)
        setSchedule(day)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [date])

  const available = useMemo(() => {
    return rooms.map((room, index) => {
      const view = presentRoom(room, index)
      const dayBookings = schedule.bookingsByRoom?.[room.name] || []
      return {
        ...view,
        bookingsToday: dayBookings.length,
        isBusy: dayBookings.length > 0,
      }
    })
  }, [rooms, schedule])

  return (
    <div className="page-shell app-dashboard">
      <header className="dash-hero">
        <div>
          <p className="eyebrow">Guest workspace</p>
          <h1>Welcome, {user?.fullName?.split(' ')[0]}</h1>
          <p>Browse available suites and reserve with payment.</p>
        </div>
        <div className="dash-stats">
          <div>
            <span>Suites open</span>
            <strong>{rooms.length}</strong>
          </div>
          <div>
            <span>Your confirmed</span>
            <strong>{myCount}</strong>
          </div>
        </div>
      </header>

      <div className="dash-toolbar">
        <label className="date-field">
          <span>Check date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <Link className="btn gold" to="/app/book">
          Book a suite
        </Link>
        <Link className="btn ghost" to="/app/bookings">
          My bookings
        </Link>
      </div>

      {error && <p className="alert error">{error}</p>}

      {loading ? (
        <LoadingState label="Loading available rooms…" />
      ) : (
        <>
          <h2 className="subhead">Available rooms</h2>
          <div className="room-grid">
            {available.length === 0 ? (
              <p className="muted">No rooms available right now.</p>
            ) : (
              available.map((room) => (
                <article key={room.id} className="room-card">
                  <Link to={`/app/book?roomId=${room.id}&date=${date}`} className="room-card-media">
                    <img src={room.image} alt={room.name} loading="lazy" />
                    <span className="room-card-badge">{room.type}</span>
                  </Link>
                  <div className="room-card-body">
                    <div className="room-card-top">
                      <div>
                        <h3>{room.name}</h3>
                        <p className="room-card-meta">
                          Floor {room.floor} · {room.capacity} guests
                        </p>
                      </div>
                      <span className={room.isBusy ? 'avail-chip busy' : 'avail-chip free'}>
                        {room.isBusy ? `${room.bookingsToday} booked` : 'Open'}
                      </span>
                    </div>
                    <ul className="room-card-amenities">
                      {room.amenities.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="room-card-foot">
                      <p className="room-card-price">
                        <strong>${room.rate}</strong>
                        <span>/ session</span>
                      </p>
                      <Link className="btn gold sm" to={`/app/book?roomId=${room.id}&date=${date}`}>
                        Book & pay
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
