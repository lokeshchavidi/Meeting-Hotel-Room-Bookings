import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HOTEL } from '../data/roomPresentation'

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout, loading } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  let links = []
  if (!loading && isAuthenticated && isAdmin) {
    links = [
      { to: '/admin', label: 'Dashboard', end: true },
      { to: '/admin/rooms', label: 'Rooms' },
      { to: '/admin/schedule', label: 'Schedule' },
      { to: '/admin/payment-gateway', label: 'Payment gateway' },
    ]
  } else if (!loading && isAuthenticated) {
    links = [
      { to: '/app', label: 'Available rooms', end: true },
      { to: '/app/book', label: 'Book & pay' },
      { to: '/app/bookings', label: 'My bookings' },
      { to: '/app/schedule', label: 'Schedule' },
    ]
  } else {
    links = [
      { to: '/', label: 'Home', end: true },
      { to: '/rooms', label: 'Rooms' },
      { to: '/login', label: 'Sign in' },
    ]
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  function handleLogout() {
    setOpen(false)
    logout()
    navigate('/')
  }

  const homeTo = isAuthenticated ? (isAdmin ? '/admin' : '/app') : '/'

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="site-header-inner">
        <Link to={homeTo} className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <strong>{HOTEL.name}</strong>
            <small>
              {isAuthenticated ? (isAdmin ? 'Admin console' : 'Guest portal') : 'Meeting Suites'}
            </small>
          </span>
        </Link>

        <button
          type="button"
          className={`nav-toggle ${open ? 'is-open' : ''}`}
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>

        <nav className={`site-nav ${open ? 'is-open' : ''}`} aria-label="Primary">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? 'nav-item is-active' : 'nav-item')}
            >
              {link.label}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <>
              <span className="nav-user">{user?.fullName?.split(' ')[0]}</span>
              <button type="button" className="btn ghost nav-cta" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/register" className="btn gold nav-cta" onClick={() => setOpen(false)}>
              Register
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
