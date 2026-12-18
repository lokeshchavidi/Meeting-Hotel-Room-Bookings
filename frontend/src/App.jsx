import { NavLink, Route, Routes } from 'react-router-dom'
import RoomsPage from './pages/RoomsPage'
import BookRoomPage from './pages/BookRoomPage'
import DaySchedulePage from './pages/DaySchedulePage'
import MyBookingsPage from './pages/MyBookingsPage'

const links = [
  { to: '/', label: 'Rooms' },
  { to: '/book', label: 'Book a room' },
  { to: '/schedule', label: 'Day schedule' },
  { to: '/my-bookings', label: 'My bookings' },
]

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <p className="brand-name">RoomDesk</p>
            <p className="brand-tag">Meeting rooms without double-booking</p>
          </div>
        </div>
        <nav className="nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<RoomsPage />} />
          <Route path="/book" element={<BookRoomPage />} />
          <Route path="/schedule" element={<DaySchedulePage />} />
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Routes>
      </main>
    </div>
  )
}
