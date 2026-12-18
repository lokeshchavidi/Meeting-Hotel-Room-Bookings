import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingState from './LoadingState'

/** Public marketing pages — redirect signed-in users to their role home. */
export default function GuestOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()

  if (loading) {
    return (
      <div className="page-shell">
        <LoadingState label="Loading…" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/app'} replace />
  }

  return children
}
