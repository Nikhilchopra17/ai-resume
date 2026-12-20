import { createContext, useContext, useState, useEffect } from 'react'
import { api, getToken, setToken } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  useEffect(() => {
    if (!getToken()) return
    api('/auth/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } })
    setToken(data.token)
    setUser(data.user)
  }

  const register = async (name, email, password) => {
    const data = await api('/auth/register', { method: 'POST', body: { name, email, password } })
    if (data.token && data.user) {
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const verifyEmail = async (email, otp) => {
    const data = await api('/auth/verify-email', { method: 'POST', body: { email, otp } })
    setToken(data.token)
    setUser(data.user)
    return data
  }

  const resendOtp = async (email) => {
    return api('/auth/resend-otp', { method: 'POST', body: { email } })
  }

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  const updateProfile = async (fields) => {
    const updated = await api('/auth/me', { method: 'PUT', body: fields })
    setUser(updated)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, register, verifyEmail, resendOtp, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)