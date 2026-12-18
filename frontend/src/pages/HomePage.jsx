import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { roomsApi } from '../api'
import RoomCard from '../components/RoomCard'
import LoadingState from '../components/LoadingState'
import Seo, { hotelJsonLd } from '../components/Seo'
import { AMENITIES, HERO_IMAGE, HOTEL, TESTIMONIALS } from '../data/roomPresentation'
import { DEFAULT_SEO } from '../seo/site'

export default function HomePage() {
  const navigate = useNavigate()
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState({
    date: '',
    guests: '4',
    roomId: '',
  })

  useEffect(() => {
    roomsApi
      .list()
      .then((data) => {
        setRooms(data)
        if (data[0]) setSearch((prev) => ({ ...prev, roomId: String(data[0].id) }))
      })
      .catch(() => setRooms([]))
      .finally(() => setLoading(false))
  }, [])

  function handleSearch(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (search.roomId) params.set('roomId', search.roomId)
    if (search.date) params.set('date', search.date)
    navigate(`/login`, { state: { from: `/app/book?${params.toString()}` } })
  }

  const featured = rooms.slice(0, 3)

  return (
    <>
      <Seo
        title={DEFAULT_SEO.title}
        description={DEFAULT_SEO.description}
        path="/"
        image={HERO_IMAGE}
        jsonLd={hotelJsonLd()}
      />
      <section className="hero">
        <img className="hero-image" src={HERO_IMAGE} alt="Steins hotel lobby" />
        <div className="hero-veil" />
        <div className="hero-content">
          <p className="eyebrow">Luxury meeting hotel</p>
          <h1>{HOTEL.name}</h1>
          <p className="hero-lead">{HOTEL.tagline}</p>

          <form className="hero-search" onSubmit={handleSearch}>
            <label>
              <span>Suite</span>
              <select
                value={search.roomId}
                onChange={(e) => setSearch({ ...search, roomId: e.target.value })}
              >
                {rooms.length === 0 && <option value="">All suites</option>}
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Date</span>
              <input
                type="date"
                value={search.date}
                onChange={(e) => setSearch({ ...search, date: e.target.value })}
              />
            </label>
            <label>
              <span>Guests</span>
              <select
                value={search.guests}
                onChange={(e) => setSearch({ ...search, guests: e.target.value })}
              >
                {[2, 4, 6, 8, 12, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn gold">
              Check availability
            </button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured suites</p>
            <h2>Spaces designed for decisive days</h2>
          </div>
          <Link to="/rooms" className="text-link">
            View all rooms
          </Link>
        </div>

        {loading ? (
          <LoadingState label="Loading suites…" />
        ) : (
          <div className="room-grid">
            {featured.map((room, index) => (
              <RoomCard key={room.id} room={room} index={index} />
            ))}
          </div>
        )}
      </section>

      <section className="section amenities-section">
        <div className="section-head centered">
          <p className="eyebrow">Amenities</p>
          <h2>Hospitality, refined for work</h2>
        </div>
        <div className="amenity-grid">
          {AMENITIES.map((item) => (
            <article key={item.title} className="amenity-card">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head centered">
          <p className="eyebrow">Guest voices</p>
          <h2>Trusted by discerning teams</h2>
        </div>
        <div className="testimonial-grid">
          {TESTIMONIALS.map((item) => (
            <blockquote key={item.name} className="testimonial-card">
              <p>“{item.quote}”</p>
              <footer>
                <strong>{item.name}</strong>
                <span>{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div>
          <h2>Reserve your suite</h2>
          <p>Clash-free booking from 9 AM to 7 PM, every weekday.</p>
        </div>
        <Link to="/register" className="btn gold">
          Begin reservation
        </Link>
      </section>
    </>
  )
}
