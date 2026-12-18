import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout() {
  const location = useLocation()
  const { isAuthenticated, loading } = useAuth()
  const isPublicHome = location.pathname === '/' && !isAuthenticated && !loading
  const showFooter = !isAuthenticated

  return (
    <div className={`site ${isPublicHome ? 'is-home' : ''} ${isAuthenticated ? 'is-app' : ''}`}>
      <Navbar />
      <main key={location.pathname} className="site-main">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  )
}
