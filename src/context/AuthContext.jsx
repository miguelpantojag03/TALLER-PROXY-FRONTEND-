import { createContext, useContext, useState, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('auth')
    return stored ? JSON.parse(stored) : null
  })

  const login = useCallback(async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password })
    const userData = { token: data.token, username: data.username, plan: data.plan }
    localStorage.setItem('auth', JSON.stringify(userData))
    setUser(userData)
    return userData
  }, [])

  const register = useCallback(async (username, email, password, plan) => {
    const { data } = await api.post('/auth/register', { username, email, password, plan })
    const userData = { token: data.token, username: data.username, plan: data.plan }
    localStorage.setItem('auth', JSON.stringify(userData))
    setUser(userData)
    return userData
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('auth')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
