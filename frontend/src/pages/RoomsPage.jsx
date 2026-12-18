import { useEffect, useState } from 'react'
import { roomsApi } from '../api'

const emptyForm = { name: '', floor: '', capacity: '' }

export default function RoomsPage() {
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
    <section className="panel">
      <div className="panel-head">
        <div>
          <h1>Rooms</h1>
          <p>Manage meeting rooms — name, floor, and capacity (2–50).</p>
        </div>
      </div>

      <form className="room-form" onSubmit={handleSubmit}>
        <label>
          Name
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Aurora"
          />
        </label>
        <label>
          Floor
          <input
            required
            type="number"
            value={form.floor}
            onChange={(e) => setForm({ ...form, floor: e.target.value })}
            placeholder="1"
          />
        </label>
        <label>
          Capacity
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
          <button type="submit" className="btn primary" disabled={saving}>
            {editingId ? 'Save changes' : 'Add room'}
          </button>
          {editingId && (
            <button type="button" className="btn ghost" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {error && <p className="banner error">{error}</p>}
      {loading ? (
        <p className="muted">Loading rooms…</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Floor</th>
                <th>Capacity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.length === 0 ? (
                <tr>
                  <td colSpan={4} className="muted">
                    No rooms yet. Add one above.
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room.id}>
                    <td>{room.name}</td>
                    <td>{room.floor}</td>
                    <td>{room.capacity}</td>
                    <td className="row-actions">
                      <button type="button" className="btn small" onClick={() => startEdit(room)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn small danger"
                        onClick={() => handleDelete(room)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
