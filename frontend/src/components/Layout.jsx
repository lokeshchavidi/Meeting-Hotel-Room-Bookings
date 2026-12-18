import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from './Navbar'
import Footer from './Footer'
import Seo from './Seo'

export default function Layout() {
  const location = useLocation()
  const { isAuthenticated, loading } = useAuth()
  const isPublicHome = location.pathname === '/' && !isAuthenticated && !loading
  const showFooter = !isAuthenticated
  const privateArea =
    location.pathname.startsWith('/app') || location.pathname.startsWith('/admin')

  return (
    <div className={`site ${isPublicHome ? 'is-home' : ''} ${isAuthenticated ? 'is-app' : ''}`}>
      {privateArea && (
        <Seo
          title="Steins account"
          description="Private Steins workspace"
          path={location.pathname}
          noIndex
        />
      )}
      <Navbar />
      <main key={location.pathname} className="site-main">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  )
}
