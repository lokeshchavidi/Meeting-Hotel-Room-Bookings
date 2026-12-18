import { useEffect, useMemo, useState } from 'react'
import { bookingsApi, roomsApi } from '../api'
import LoadingState from '../components/LoadingState'

const HOURS = Array.from({ length: 10 }, (_, i) => 9 + i)

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function hourLabel(hour) {
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const display = hour % 12 === 0 ? 12 : hour % 12
  return `${display} ${suffix}`
}

function parseTime(value) {
  const [h, m] = value.split(':').map(Number)
  return h + m / 60
}

function bookingCoversHour(booking, hour) {
  const start = parseTime(booking.startTime)
  const end = parseTime(booking.endTime)
  return start < hour + 1 && end > hour
}

export default function DaySchedulePage() {
  const [date, setDate] = useState(todayIso())
  const [rooms, setRooms] = useState([])
  const [schedule, setSchedule] = useState({ bookingsByRoom: {} })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    roomsApi.list().then(setRooms).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    bookingsApi
      .byDate(date)
      .then((data) => {
        if (!cancelled) setSchedule(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [date])

  const roomRows = useMemo(() => {
    const namesFromSchedule = Object.keys(schedule.bookingsByRoom || {})
    const allNames = new Set([...rooms.map((r) => r.name), ...namesFromSchedule])
    return [...allNames].sort((a, b) => a.localeCompare(b))
  }, [rooms, schedule])

  return (
    <div className="page-shell">
      <header className="page-hero schedule-hero">
        <div>
          <p className="eyebrow">Operations</p>
          <h1>Day schedule</h1>
          <p>Rooms as rows, hourly columns from 9 AM to 7 PM.</p>
        </div>
        <label className="date-field">
          <span>Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </header>

      {error && <p className="alert error">{error}</p>}

      {loading ? (
        <LoadingState label="Loading schedule…" />
      ) : (
        <div className="timetable-shell">
          <table className="timetable">
            <thead>
              <tr>
                <th className="room-col">Room</th>
                {HOURS.map((hour) => (
                  <th key={hour}>{hourLabel(hour)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roomRows.length === 0 ? (
                <tr>
                  <td colSpan={HOURS.length + 1} className="muted">
                    No rooms to show.
                  </td>
                </tr>
              ) : (
                roomRows.map((roomName) => {
                  const bookings = schedule.bookingsByRoom?.[roomName] || []
                  return (
                    <tr key={roomName}>
                      <td className="room-col">{roomName}</td>
                      {HOURS.map((hour) => {
                        const hit = bookings.find((b) => bookingCoversHour(b, hour))
                        return (
                          <td
                            key={hour}
                            className={hit ? 'slot booked' : 'slot'}
                            title={
                              hit
                                ? `${hit.meetingTitle} (${hit.startTime.slice(0, 5)}–${hit.endTime.slice(0, 5)})`
                                : undefined
                            }
                          >
                            {hit ? hit.meetingTitle : ''}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
