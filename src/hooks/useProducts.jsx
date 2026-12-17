import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { INITIAL_PRODUCTS } from '../data/mockProducts'

const ProductsContext = createContext(null)

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [userLocation, setUserLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState('idle')

  useEffect(() => {
    const saved = localStorage.getItem('cercaprecio_products')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        // Migrar productos viejos sin imagen
        const migrated = parsed.map((p) =>
          p.image
            ? p
            : {
                ...p,
                image: `https://picsum.photos/seed/${p.id || p.name}/200/200`
              }
        )
        setProducts(migrated)
        localStorage.setItem('cercaprecio_products', JSON.stringify(migrated))
      } catch {
        setProducts(INITIAL_PRODUCTS)
        localStorage.setItem('cercaprecio_products', JSON.stringify(INITIAL_PRODUCTS))
      }
    } else {
      setProducts(INITIAL_PRODUCTS)
      localStorage.setItem('cercaprecio_products', JSON.stringify(INITIAL_PRODUCTS))
    }
  }, [])

  const persist = useCallback((next) => {
    setProducts(next)
    localStorage.setItem('cercaprecio_products', JSON.stringify(next))
  }, [])

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported')
      // Fallback: San Martín, Buenos Aires
      setUserLocation({ lat: -34.579, lng: -58.537 })
      return
    }
    setLocationStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        })
        setLocationStatus('ready')
      },
      () => {
        // Fallback si el usuario deniega
        setUserLocation({ lat: -34.579, lng: -58.537 })
        setLocationStatus('fallback')
      },
      { enableHighAccuracy: false, timeout: 8000 }
    )
  }, [])

  useEffect(() => {
    requestLocation()
  }, [requestLocation])

  const addProduct = useCallback(
    (product) => {
      const id = `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const newProduct = {
        ...product,
        id,
        image: product.image || `https://picsum.photos/seed/${id}/200/200`,
        createdAt: new Date().toISOString()
      }
      persist([newProduct, ...products])
      return newProduct
    },
    [products, persist]
  )

  const removeProduct = useCallback(
    (id) => {
      persist(products.filter((p) => p.id !== id))
    },
    [products, persist]
  )

  const searchProducts = useCallback(
    ({ query = '', maxPrice = Infinity, maxDistance = Infinity, sortBy = 'price' }) => {
      const q = query.trim().toLowerCase()
      let results = products.map((p) => {
        let distance = null
        if (userLocation && p.lat != null && p.lng != null) {
          distance = haversine(userLocation.lat, userLocation.lng, p.lat, p.lng)
        }
        return { ...p, distance }
      })

      if (q) {
        results = results.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.store.toLowerCase().includes(q)
        )
      }

      results = results.filter((p) => {
        if (p.price > maxPrice) return false
        if (p.distance != null && p.distance > maxDistance) return false
        return true
      })

      results.sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price
        if (sortBy === 'distance') {
          if (a.distance == null) return 1
          if (b.distance == null) return -1
          return a.distance - b.distance
        }
        return a.name.localeCompare(b.name, 'es')
      })

      return results
    },
    [products, userLocation]
  )

  return (
    <ProductsContext.Provider
      value={{
        products,
        userLocation,
        locationStatus,
        requestLocation,
        addProduct,
        removeProduct,
        searchProducts
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error('useProducts debe usarse dentro de ProductsProvider')
  return ctx
}
