import { useMemo } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'
import ProductCard from '../components/ProductCard'

export default function MyProducts() {
  const { user } = useAuth()
  const { products, removeProduct, userLocation, searchProducts } = useProducts()

  const mine = useMemo(() => {
    // Productos del usuario logueado (por email) o todos si es tienda y quiere ver los suyos
    const owned = products.filter((p) => p.ownerEmail === user?.email)
    // Adjuntar distancia
    return owned.map((p) => {
      let distance = null
      if (userLocation && p.lat != null && p.lng != null) {
        const R = 6371
        const dLat = ((p.lat - userLocation.lat) * Math.PI) / 180
        const dLon = ((p.lng - userLocation.lng) * Math.PI) / 180
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos((userLocation.lat * Math.PI) / 180) *
            Math.cos((p.lat * Math.PI) / 180) *
            Math.sin(dLon / 2) ** 2
        distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      }
      return { ...p, distance }
    })
  }, [products, user, userLocation])

  return (
    <section>
      <header className="page-header">
        <h1 className="page-title">Mis publicaciones</h1>
        <p className="page-subtitle">Ofertas que publicaste vos</p>
      </header>

      {mine.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontSize: '2rem' }}>📦</p>
          <p>
            Todavía no publicaste nada.
            <br />
            Andá a <strong>Publicar</strong> para agregar tu primera oferta.
          </p>
        </div>
      ) : (
        <>
          <p className="results-count">
            {mine.length} producto{mine.length !== 1 ? 's' : ''} publicado
            {mine.length !== 1 ? 's' : ''}
          </p>
          <div className="results">
            {mine.map((p) => (
              <ProductCard key={p.id} product={p} onDelete={removeProduct} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
