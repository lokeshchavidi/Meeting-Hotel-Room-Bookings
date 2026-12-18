import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import GuestOnlyRoute from './components/GuestOnlyRoute'
import RoleHome from './components/RoleHome'
import RoomsPage from './pages/RoomsPage'
import RoomDetailPage from './pages/RoomDetailPage'
import BookRoomPage from './pages/BookRoomPage'
import DaySchedulePage from './pages/DaySchedulePage'
import MyBookingsPage from './pages/MyBookingsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminPaymentGatewayPage from './pages/AdminPaymentGatewayPage'
import UserDashboardPage from './pages/UserDashboardPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public — hidden after login */}
        <Route path="/" element={<RoleHome />} />
        <Route
          path="/rooms"
          element={
            <GuestOnlyRoute>
              <RoomsPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/rooms/:id"
          element={
            <GuestOnlyRoute>
              <RoomDetailPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <LoginPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnlyRoute>
              <RegisterPage />
            </GuestOnlyRoute>
          }
        />

        {/* Guest user app */}
        <Route
          path="/app"
          element={
            <ProtectedRoute userOnly>
              <UserDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/book"
          element={
            <ProtectedRoute userOnly>
              <BookRoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/bookings"
          element={
            <ProtectedRoute userOnly>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/schedule"
          element={
            <ProtectedRoute userOnly>
              <DaySchedulePage />
            </ProtectedRoute>
          }
        />

        {/* Admin console */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/rooms"
          element={
            <ProtectedRoute adminOnly>
              <RoomsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/schedule"
          element={
            <ProtectedRoute adminOnly>
              <DaySchedulePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payment-gateway"
          element={
            <ProtectedRoute adminOnly>
              <AdminPaymentGatewayPage />
            </ProtectedRoute>
          }
        />

        {/* Legacy redirects */}
        <Route path="/book" element={<Navigate to="/app/book" replace />} />
        <Route path="/my-bookings" element={<Navigate to="/app/bookings" replace />} />
        <Route path="/schedule" element={<Navigate to="/app/schedule" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
