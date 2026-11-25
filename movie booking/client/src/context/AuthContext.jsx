import { useEffect, useState } from 'react'
import { getCurrentUser, login as loginRequest, register as registerRequest } from '../services/authService'
import { AuthContext } from './authContext'

const TOKEN_KEY = 'movieBookingToken'
const USER_KEY = 'movieBookingUser'

const readStoredUser = () => {
  try {
    const storedUser = localStorage.getItem(USER_KEY)
    return storedUser ? JSON.parse(storedUser) : null
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

const saveSession = ({ token, user }) => {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(readStoredUser)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)
        localStorage.setItem(USER_KEY, JSON.stringify(currentUser))
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setToken(null)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    verifySession()
  }, [token])

  const completeLogin = (session) => {
    saveSession(session)
    setToken(session.token)
    setUser(session.user)
  }

  const register = async (credentials) => {
    const session = await registerRequest(credentials)
    completeLogin(session)
    return session.user
  }

  const login = async (credentials) => {
    const session = await loginRequest(credentials)
    completeLogin(session)
    return session.user
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, isLoading, isAuthenticated: Boolean(user && token), register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthProvider
