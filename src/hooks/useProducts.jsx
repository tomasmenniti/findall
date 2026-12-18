import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { INITIAL_PRODUCTS, normalizeText } from '../data/mockProducts'
import { isPromoActive, withPromo } from '../lib/promo'
import { storeIdOf } from '../lib/catalog'

const ProductsContext = createContext(null)

// Subir esta versión fuerza a actualizar los productos mock guardados en el navegador
const DATA_VERSION = '4'
const DATA_VERSION_KEY = 'cercaprecio_products_version'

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
    if (!saved) {
      persistInitial(INITIAL_PRODUCTS)
      return
    }
    try {
      const parsed = JSON.parse(saved)
      const mockById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]))
      const version = localStorage.getItem(DATA_VERSION_KEY)

      const migrated = parsed.map((p) => {
        // Productos mock: se actualizan a la última versión del catálogo (nombre, foto, código)
        if (version !== DATA_VERSION && mockById.has(p.id)) {
          const fresh = mockById.get(p.id)
          return {
            ...p,
            name: fresh.name,
            group: fresh.group,
            price: fresh.price,
            barcode: fresh.barcode,
            image: fresh.image,
            storeId: fresh.storeId,
            promo: fresh.promo || null
          }
        }
        // Productos viejos: se descartan las imágenes aleatorias (picsum) o ilustraciones guardadas
        if (p.image && (p.image.includes('picsum.photos') || p.image.startsWith('/images/products/'))) {
          return { ...p, image: null }
        }
        return p
      })

      setProducts(migrated)
      localStorage.setItem('cercaprecio_products', JSON.stringify(migrated))
      localStorage.setItem(DATA_VERSION_KEY, DATA_VERSION)
    } catch {
      persistInitial(INITIAL_PRODUCTS)
    }

    function persistInitial(list) {
      setProducts(list)
      localStorage.setItem('cercaprecio_products', JSON.stringify(list))
      localStorage.setItem(DATA_VERSION_KEY, DATA_VERSION)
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
        image: product.image || null,
        createdAt: new Date().toISOString()
      }
      persist([newProduct, ...products])
      return newProduct
    },
    [products, persist]
  )

  // Cuando una tienda cambia su nombre, se actualizan también sus publicaciones
  const renameStoreForOwner = useCallback(
    (ownerEmail, newName) => {
      if (!ownerEmail || !newName) return
      persist(products.map((p) => (p.ownerEmail === ownerEmail ? { ...p, store: newName } : p)))
    },
    [products, persist]
  )

  // Promociones pagas (el cobro es simulado)
  const startPromotion = useCallback(
    (id, { discountPct, days, cost }) => {
      const until = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString()
      persist(
        products.map((p) =>
          p.id === id
            ? { ...p, promo: { discountPct, days, cost, startedAt: new Date().toISOString(), until } }
            : p
        )
      )
    },
    [products, persist]
  )

  const stopPromotion = useCallback(
    (id) => {
      persist(products.map((p) => (p.id === id ? { ...p, promo: null } : p)))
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
      const q = normalizeText(query.trim())
      let results = products.map((p) => {
        let distance = null
        if (userLocation && p.lat != null && p.lng != null) {
          distance = haversine(userLocation.lat, userLocation.lng, p.lat, p.lng)
        }
        return { ...withPromo(p), distance }
      })

      if (q) {
        results = results.filter(
          (p) =>
            normalizeText(p.name).includes(q) ||
            normalizeText(p.category).includes(q) ||
            normalizeText(p.store).includes(q)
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

  // Productos de una tienda (con promos aplicadas y distancia en km)
  const getStoreProducts = useCallback(
    (storeId) =>
      products
        .filter((p) => storeIdOf(p) === storeId)
        .map((p) => ({
          ...withPromo(p),
          distance:
            userLocation && p.lat != null && p.lng != null
              ? haversine(userLocation.lat, userLocation.lng, p.lat, p.lng)
              : null
        })),
    [products, userLocation]
  )

  // Catálogo con precios promocionales aplicados (para favoritos, perfil, etc.)
  const catalogProducts = useMemo(() => products.map(withPromo), [products])

  // Productos con promoción activa, ordenados por descuento (para el panel derecho de Inicio)
  const promoted = useMemo(() => {
    const list = products
      .filter((p) => isPromoActive(p))
      .map((p) => {
        const distance =
          userLocation && p.lat != null && p.lng != null
            ? haversine(userLocation.lat, userLocation.lng, p.lat, p.lng)
            : null
        return { ...withPromo(p), distance }
      })
      .sort((a, b) => b.promoPct - a.promoPct)
    // Rotación diaria para repartir la visibilidad entre anunciantes
    if (list.length > 1) {
      const shift = new Date().getDate() % list.length
      return [...list.slice(shift), ...list.slice(0, shift)]
    }
    return list
  }, [products, userLocation])

  return (
    <ProductsContext.Provider
      value={{
        products,
        userLocation,
        locationStatus,
        requestLocation,
        addProduct,
        removeProduct,
        renameStoreForOwner,
        startPromotion,
        stopPromotion,
        catalogProducts,
        getStoreProducts,
        promoted,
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
