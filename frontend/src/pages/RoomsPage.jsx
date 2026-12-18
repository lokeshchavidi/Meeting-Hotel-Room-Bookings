import { useEffect, useState } from 'react'
import { roomsApi } from '../api'
import RoomCard from '../components/RoomCard'
import LoadingState from '../components/LoadingState'
import Seo from '../components/Seo'
import { useAuth } from '../context/AuthContext'

const emptyForm = { name: '', floor: '', capacity: '' }

export default function RoomsPage() {
  const { isAdmin } = useAuth()
  const [rooms, setRooms] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function loadRooms() {
    setLoading(true)
    setError('')
    try {
      const data = await roomsApi.list()
      setRooms(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRooms()
  }, [])

  function startEdit(room) {
    setEditingId(room.id)
    setForm({
      name: room.name,
      floor: String(room.floor),
      capacity: String(room.capacity),
    })
    setError('')
    document.getElementById('manage-rooms')?.scrollIntoView({ behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const payload = {
      name: form.name.trim(),
      floor: Number(form.floor),
      capacity: Number(form.capacity),
    }

    try {
      if (editingId) {
        await roomsApi.update(editingId, payload)
      } else {
        await roomsApi.create(payload)
      }
      resetForm()
      await loadRooms()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(room) {
    if (!window.confirm(`Delete room "${room.name}"?`)) return
    setError('')
    try {
      await roomsApi.remove(room.id)
      if (editingId === room.id) resetForm()
      await loadRooms()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page-shell">
      {!isAdmin && (
        <Seo
          title="Meeting rooms & suites"
          description="Explore Steins private salons, boardrooms, and grand suites. View capacity, amenities, and book your session."
          path="/rooms"
        />
      )}
      <header className="page-hero">
        <p className="eyebrow">Suites</p>
        <h1>Our rooms</h1>
        <p>Discover refined meeting spaces — then manage inventory below.</p>
      </header>

      {error && <p className="alert error">{error}</p>}

      {loading ? (
        <LoadingState label="Loading rooms…" />
      ) : (
        <div className="room-grid">
          {rooms.length === 0 ? (
            <p className="muted">No rooms yet. Add one in management.</p>
          ) : (
            rooms.map((room, index) => (
              <RoomCard
                key={room.id}
                room={room}
                index={index}
                showManage={isAdmin}
                onEdit={startEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      )}

      {isAdmin && (
        <section id="manage-rooms" className="manage-panel">
          <div className="section-head">
            <div>
              <p className="eyebrow">Administration</p>
              <h2>{editingId ? 'Edit suite' : 'Add a suite'}</h2>
              <p>Names must be unique. Capacity stays between 2 and 50.</p>
            </div>
          </div>

          <form className="luxury-form manage-form" onSubmit={handleSubmit}>
            <label>
              <span>Name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Aurora"
              />
            </label>
            <label>
              <span>Floor</span>
              <input
                required
                type="number"
                value={form.floor}
                onChange={(e) => setForm({ ...form, floor: e.target.value })}
                placeholder="1"
              />
            </label>
            <label>
              <span>Capacity</span>
              <input
                required
                type="number"
                min={2}
                max={50}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                placeholder="8"
              />
            </label>
            <div className="form-actions">
              <button type="submit" className="btn gold" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add room'}
              </button>
              {editingId && (
                <button type="button" className="btn ghost" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}
    </div>
  )
}
