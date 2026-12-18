import { Link } from 'react-router-dom'
import { HOTEL } from '../data/roomPresentation'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <p className="footer-brand">{HOTEL.name}</p>
          <p className="footer-copy">{HOTEL.tagline}</p>
        </div>
        <div>
          <p className="footer-label">Explore</p>
          <Link to="/rooms">Rooms</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Register</Link>
        </div>
        <div>
          <p className="footer-label">Visit</p>
          <p>12 Grand Avenue</p>
          <p>Open {HOTEL.hours}</p>
          <p>concierge@steins.hotel</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {HOTEL.name}. All rights reserved.</p>
      </div>
    </footer>
  )
}
