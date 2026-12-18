import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api'

const AuthContext = createContext(null)

const STORAGE_KEY = 'steins_token'
const USER_KEY = 'steins_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY))
  const [loading, setLoading] = useState(!!localStorage.getItem(STORAGE_KEY))

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    authApi
      .me()
      .then((data) => {
        setUser(data)
        localStorage.setItem(USER_KEY, JSON.stringify(data))
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.removeItem(USER_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [token])

  function persist(auth) {
    localStorage.setItem(STORAGE_KEY, auth.token)
    localStorage.setItem(USER_KEY, JSON.stringify(auth))
    setToken(auth.token)
    setUser(auth)
  }

  async function login(email, password) {
    const auth = await authApi.login({ email, password })
    persist(auth)
    return auth
  }

  async function register(fullName, email, password) {
    const auth = await authApi.register({ fullName, email, password })
    persist(auth)
    return auth
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
    }),
    [user, token, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
