import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const MOCK_USERS = [
  {
    email: 'consumidor@cercaprecio.com',
    password: '123456',
    name: 'Ana Consumidor',
    role: 'consumer'
  },
  {
    email: 'tienda@cercaprecio.com',
    password: '123456',
    name: 'Supermercado Norte',
    role: 'store',
    storeName: 'Supermercado Norte'
  }
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('cercaprecio_user')
    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch {
        localStorage.removeItem('cercaprecio_user')
      }
    }
    setLoading(false)
  }, [])

  const login = (email, password) => {
    const found = MOCK_USERS.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    )
    if (!found) {
      return { ok: false, error: 'Email o contraseña incorrectos' }
    }
    const session = {
      email: found.email,
      name: found.name,
      role: found.role,
      storeName: found.storeName || null
    }
    setUser(session)
    localStorage.setItem('cercaprecio_user', JSON.stringify(session))
    return { ok: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('cercaprecio_user')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
