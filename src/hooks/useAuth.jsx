import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const SESSION_KEY = 'cercaprecio_user'
const PROFILES_KEY = 'cercaprecio_profiles'

// Campos editables de cada perfil. El email y el rol no se pueden modificar.
export const PROFILE_FIELDS = {
  consumer: ['name', 'avatar', 'phone', 'city', 'radiusKm'],
  store: [
    'storeName',
    'avatar',
    'description',
    'phone',
    'website',
    'address',
    'city',
    'hours',
    'lat',
    'lng'
  ]
}

const MOCK_USERS = [
  {
    email: 'consumidor@cercaprecio.com',
    password: '123456',
    role: 'consumer',
    profile: {
      name: 'Ana Consumidor',
      avatar: '👤',
      phone: '',
      city: 'San Martín, Buenos Aires',
      radiusKm: 5
    }
  },
  {
    email: 'tienda@cercaprecio.com',
    password: '123456',
    role: 'store',
    storeId: 'supermercado-norte',
    profile: {
      storeName: 'Supermercado Norte',
      avatar: '🏪',
      description: 'Supermercado de barrio con precios competitivos en almacén, frescos y limpieza.',
      phone: '',
      website: '',
      address: '',
      city: 'San Martín, Buenos Aires',
      hours: 'Lun a Sáb 8:00 – 21:00 · Dom 9:00 – 14:00',
      lat: null,
      lng: null
    }
  }
]

function readProfiles() {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}')
  } catch {
    return {}
  }
}

function pickProfile(role, source) {
  const out = {}
  PROFILE_FIELDS[role].forEach((key) => {
    if (source[key] !== undefined) out[key] = source[key]
  })
  return out
}

// Arma la sesión a partir de los datos base del usuario + los cambios guardados del perfil
function buildSession(base, overrides = {}) {
  const profile = { ...base.profile, ...overrides }
  const session = { email: base.email, role: base.role, storeId: base.storeId, ...profile }
  session.name = base.role === 'store' ? profile.storeName : profile.name
  return session
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        const base = MOCK_USERS.find((u) => u.email === parsed.email)
        // Se reconstruye desde la base para incorporar campos de perfil nuevos
        setUser(base ? buildSession(base, { ...pickProfile(base.role, parsed) }) : parsed)
      } catch {
        localStorage.removeItem(SESSION_KEY)
      }
    }
    setLoading(false)
  }, [])

  const persistSession = (session) => {
    setUser(session)
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  }

  const login = (email, password) => {
    const found = MOCK_USERS.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    )
    if (!found) {
      return { ok: false, error: 'Email o contraseña incorrectos' }
    }
    const overrides = readProfiles()[found.email] || {}
    persistSession(buildSession(found, overrides))
    return { ok: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }

  // Guarda cambios del perfil (también para próximos ingresos). Devuelve la sesión actualizada.
  const updateProfile = (patch) => {
    if (!user) return { ok: false, error: 'No hay sesión activa' }
    const base = MOCK_USERS.find((u) => u.email === user.email)
    const changes = pickProfile(user.role, patch)
    const profiles = readProfiles()
    profiles[user.email] = { ...(profiles[user.email] || {}), ...changes }
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))

    const next = base
      ? buildSession(base, profiles[user.email])
      : { ...user, ...changes, name: user.role === 'store' ? changes.storeName ?? user.storeName : changes.name ?? user.name }
    persistSession(next)
    return { ok: true, user: next }
  }

  // Datos públicos de una tienda (si es una tienda con cuenta); null si solo existe como oferta
  const getStoreProfile = (storeId) => {
    const base = MOCK_USERS.find((u) => u.role === 'store' && u.storeId === storeId)
    if (!base) return null
    return buildSession(base, readProfiles()[base.email] || {})
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateProfile, getStoreProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
