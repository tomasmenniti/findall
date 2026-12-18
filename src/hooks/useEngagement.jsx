import { createContext, useContext, useMemo, useState, useCallback } from 'react'
import { useAuth } from './useAuth'
import { SEED_RATINGS } from '../data/mockRatings'

// Favoritos y calificaciones de los consumidores.
// type: 'store' | 'product'. Los ids son: id estable de tienda / clave normalizada del producto.

const EngagementContext = createContext(null)

const FAV_KEY = 'cercaprecio_favorites'
const RATINGS_KEY = 'cercaprecio_ratings'

const listKey = (type) => (type === 'store' ? 'stores' : 'products')

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}')
  } catch {
    return {}
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* almacenamiento lleno o bloqueado: se mantiene en memoria */
  }
}

export function EngagementProvider({ children }) {
  const { user } = useAuth()
  const email = user?.email
  // Solo los consumidores marcan favoritos y califican; las tiendas ven los resultados
  const canInteract = user?.role === 'consumer'

  const [favorites, setFavorites] = useState(() => read(FAV_KEY))
  const [ratings, setRatings] = useState(() => read(RATINGS_KEY))

  const favList = useCallback(
    (type) => (email && favorites[email]?.[listKey(type)]) || [],
    [favorites, email]
  )

  const isFavorite = useCallback((type, id) => favList(type).includes(id), [favList])

  const toggleFavorite = useCallback(
    (type, id) => {
      if (!canInteract) return
      const k = listKey(type)
      const mine = favorites[email] || { stores: [], products: [] }
      const current = mine[k] || []
      const nextList = current.includes(id) ? current.filter((x) => x !== id) : [id, ...current]
      const next = { ...favorites, [email]: { ...mine, [k]: nextList } }
      setFavorites(next)
      write(FAV_KEY, next)
    },
    [favorites, email, canInteract]
  )

  const getMyRating = useCallback(
    (type, id) => (email && ratings[email]?.[listKey(type)]?.[id]) || null,
    [ratings, email]
  )

  const rate = useCallback(
    (type, id, stars) => {
      if (!canInteract) return
      const k = listKey(type)
      const mine = ratings[email] || { stores: {}, products: {} }
      const next = {
        ...ratings,
        [email]: { ...mine, [k]: { ...(mine[k] || {}), [id]: { stars, at: new Date().toISOString() } } }
      }
      setRatings(next)
      write(RATINGS_KEY, next)
    },
    [ratings, email, canInteract]
  )

  const removeRating = useCallback(
    (type, id) => {
      if (!canInteract) return
      const k = listKey(type)
      const mine = ratings[email]
      if (!mine?.[k]?.[id]) return
      const { [id]: _removed, ...rest } = mine[k]
      const next = { ...ratings, [email]: { ...mine, [k]: rest } }
      setRatings(next)
      write(RATINGS_KEY, next)
    },
    [ratings, email, canInteract]
  )

  // Promedio = calificaciones de ejemplo + las de todos los usuarios de este navegador
  const getSummary = useCallback(
    (type, id) => {
      const seed = SEED_RATINGS[type]?.[id] || { avg: 0, count: 0 }
      let sum = seed.avg * seed.count
      let count = seed.count
      const k = listKey(type)
      Object.values(ratings).forEach((byUser) => {
        const r = byUser?.[k]?.[id]
        if (r) {
          sum += r.stars
          count += 1
        }
      })
      return { avg: count ? sum / count : 0, count }
    },
    [ratings]
  )

  const myRatings = useCallback(
    (type) => {
      const entries = (email && ratings[email]?.[listKey(type)]) || {}
      return Object.entries(entries)
        .map(([id, r]) => ({ id, ...r }))
        .sort((a, b) => new Date(b.at) - new Date(a.at))
    },
    [ratings, email]
  )

  const value = useMemo(
    () => ({
      canInteract,
      favList,
      isFavorite,
      toggleFavorite,
      getMyRating,
      rate,
      removeRating,
      getSummary,
      myRatings
    }),
    [canInteract, favList, isFavorite, toggleFavorite, getMyRating, rate, removeRating, getSummary, myRatings]
  )

  return <EngagementContext.Provider value={value}>{children}</EngagementContext.Provider>
}

export function useEngagement() {
  const ctx = useContext(EngagementContext)
  if (!ctx) throw new Error('useEngagement debe usarse dentro de EngagementProvider')
  return ctx
}
