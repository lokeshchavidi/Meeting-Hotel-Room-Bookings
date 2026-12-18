import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { roomsApi } from '../api'
import LoadingState from '../components/LoadingState'
import Seo from '../components/Seo'
import { presentRoom } from '../data/roomPresentation'

export default function RoomDetailPage() {
  const { id } = useParams()
  const [room, setRoom] = useState(null)
  const [activeImage, setActiveImage] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    roomsApi
      .list()
      .then((data) => {
        const found = data.find((item) => String(item.id) === String(id))
        if (!found) {
          setError('Suite not found')
          setRoom(null)
          return
        }
        const index = data.findIndex((item) => item.id === found.id)
        setRoom(presentRoom(found, index))
        setActiveImage(0)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="page-shell">
        <LoadingState label="Preparing suite…" />
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="page-shell">
        <p className="alert error">{error || 'Suite not found'}</p>
        <Link to="/rooms" className="btn navy">
          Back to rooms
        </Link>
      </div>
    )
  }

  return (
    <div className="page-shell detail-page">
      <Seo
        title={`${room.name} — ${room.type}`}
        description={room.description}
        path={`/rooms/${room.id}`}
        image={room.image}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'MeetingRoom',
          name: room.name,
          description: room.description,
          image: room.image,
          occupancy: {
            '@type': 'QuantitativeValue',
            value: room.capacity,
          },
        }}
      />
      <div className="breadcrumb">
        <Link to="/rooms">Rooms</Link>
        <span>/</span>
        <span>{room.name}</span>
      </div>

      <div className="detail-layout">
        <div className="detail-gallery">
          <div className="detail-hero-image">
            <img src={room.gallery[activeImage]} alt={room.name} />
          </div>
          <div className="detail-thumbs">
            {room.gallery.map((src, index) => (
              <button
                key={src}
                type="button"
                className={index === activeImage ? 'is-active' : ''}
                onClick={() => setActiveImage(index)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>

        <aside className="detail-panel">
          <p className="eyebrow">{room.type}</p>
          <h1>{room.name}</h1>
          <p className="detail-meta">
            Floor {room.floor} · {room.capacity} guests · ★ {room.rating} ({room.reviews} reviews)
          </p>
          <p className="detail-copy">{room.description}</p>

          <div className="detail-price">
            <strong>${room.rate}</strong>
            <span>per session</span>
          </div>

          <h2>Amenities</h2>
          <ul className="detail-amenities">
            {room.amenities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="detail-actions">
            <Link
              className="btn gold"
              to="/login"
              state={{ from: `/app/book?roomId=${room.id}` }}
            >
              Sign in to reserve
            </Link>
            <Link className="btn ghost" to="/register">
              Create account
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
