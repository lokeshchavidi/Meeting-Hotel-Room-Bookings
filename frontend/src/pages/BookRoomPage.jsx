import { useEffect, useState } from 'react'
import { bookingsApi, roomsApi } from '../api'

const emptyForm = {
  roomId: '',
  bookedBy: '',
  meetingTitle: '',
  date: '',
  startTime: '09:00',
  endTime: '10:00',
}

export default function BookRoomPage() {
  const [rooms, setRooms] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    roomsApi
      .list()
      .then((data) => {
        setRooms(data)
        if (data.length > 0) {
          setForm((prev) => ({ ...prev, roomId: String(data[0].id) }))
        }
      })
      .catch((err) => setError(err.message))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await bookingsApi.create({
        roomId: Number(form.roomId),
        bookedBy: form.bookedBy.trim(),
        meetingTitle: form.meetingTitle.trim(),
        date: form.date,
        startTime: form.startTime.length === 5 ? `${form.startTime}:00` : form.startTime,
        endTime: form.endTime.length === 5 ? `${form.endTime}:00` : form.endTime,
      })
      setSuccess('Room booked successfully.')
      setForm((prev) => ({
        ...emptyForm,
        roomId: prev.roomId,
        startTime: '09:00',
        endTime: '10:00',
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="panel narrow">
      <div className="panel-head">
        <div>
          <h1>Book a room</h1>
          <p>Pick a room and time. Overlaps are rejected by the server.</p>
        </div>
      </div>

      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Room
          <select
            required
            value={form.roomId}
            onChange={(e) => setForm({ ...form, roomId: e.target.value })}
          >
            {rooms.length === 0 && <option value="">No rooms available</option>}
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} — floor {room.floor} (cap {room.capacity})
              </option>
            ))}
          </select>
        </label>

        <label>
          Booked by
          <input
            required
            value={form.bookedBy}
            onChange={(e) => setForm({ ...form, bookedBy: e.target.value })}
            placeholder="Your name"
          />
        </label>

        <label>
          Meeting title
          <input
            required
            value={form.meetingTitle}
            onChange={(e) => setForm({ ...form, meetingTitle: e.target.value })}
            placeholder="Sprint planning"
          />
        </label>

        <label>
          Date
          <input
            required
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </label>

        <div className="time-row">
          <label>
            Start time
            <input
              required
              type="time"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
          </label>
          <label>
            End time
            <input
              required
              type="time"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
          </label>
        </div>

        <button type="submit" className="btn primary" disabled={saving || rooms.length === 0}>
          {saving ? 'Booking…' : 'Book room'}
        </button>
      </form>

      {error && <p className="banner error">{error}</p>}
      {success && <p className="banner success">{success}</p>}
    </section>
  )
}
