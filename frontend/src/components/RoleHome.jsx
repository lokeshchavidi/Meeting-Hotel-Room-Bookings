import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingState from './LoadingState'
import HomePage from '../pages/HomePage'

/** `/` — public home for guests; role dashboard after login. */
export default function RoleHome() {
  const { isAuthenticated, isAdmin, loading } = useAuth()

  if (loading) {
    return (
      <div className="page-shell">
        <LoadingState label="Loading…" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <HomePage />
  }

  return <Navigate to={isAdmin ? '/admin' : '/app'} replace />
}
