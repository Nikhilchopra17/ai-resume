import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const DEFAULT_USER = {
  id: 'usr_1',
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  avatar: 'avatar_1',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ai_resume_user')
    return saved ? JSON.parse(saved) : DEFAULT_USER
  })

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('ai_resume_auth') === 'true'
  })

  useEffect(() => {
    localStorage.setItem('ai_resume_auth', String(isAuthenticated))
    if (user) {
      localStorage.setItem('ai_resume_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('ai_resume_user')
    }
  }, [isAuthenticated, user])

  const login = (email, password) => {
    const loggedUser = {
      id: 'usr_' + Date.now(),
      name: email.split('@')[0],
      email: email,
      avatar: 'avatar_1',
    }
    setUser(loggedUser)
    setIsAuthenticated(true)
    return true
  }

  const register = (name, email, password) => {
    const newUser = {
      id: 'usr_' + Date.now(),
      name,
      email,
      avatar: 'avatar_1',
    }
    setUser(newUser)
    setIsAuthenticated(true)
    return true
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('ai_resume_auth')
    localStorage.removeItem('ai_resume_user')
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)