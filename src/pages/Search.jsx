import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'
import { storeIdOf } from '../lib/catalog'
import ProductCard from '../components/ProductCard'
import { PromoStrip } from '../components/PromoPanel'

const PRICE_OPTIONS = [
  { value: 2000, label: 'Hasta $2.000' },
  { value: 5000, label: 'Hasta $5.000' },
  { value: 10000, label: 'Hasta $10.000' },
  { value: 20000, label: 'Cualquier precio' }
]

const DISTANCE_OPTIONS = [
  { value: 2, label: '2 km' },
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 15, label: '15 km' }
]

const SORT_OPTIONS = [
  { value: 'price', label: 'Mejor precio' },
  { value: 'distance', label: 'Más cerca' },
  { value: 'name', label: 'Nombre' }
]

export default function Search() {
  const { user } = useAuth()
  const { searchProducts, locationStatus, requestLocation, userLocation } = useProducts()
  // La búsqueda vive en la URL (?q=) para poder enlazarla desde promociones y perfil
  const [params, setParams] = useSearchParams()
  const submittedQuery = params.get('q') || ''
  const [query, setQuery] = useState(submittedQuery)
  useEffect(() => {
    setQuery(submittedQuery)
  }, [submittedQuery])
  const [maxPrice, setMaxPrice] = useState(20000)
  const [maxDistance, setMaxDistance] = useState(
    DISTANCE_OPTIONS.some((o) => o.value === user?.radiusKm) ? user.radiusKm : 15
  )
  const [sortBy, setSortBy] = useState('price')

  const results = useMemo(
    () =>
      searchProducts({
        query: submittedQuery,
        maxPrice,
        maxDistance,
        sortBy
      }),
    [searchProducts, submittedQuery, maxPrice, maxDistance, sortBy]
  )

  const handleSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    setParams(q ? { q } : {})
  }

  const clearSearch = () => {
    setQuery('')
    setParams({})
  }

  const locationLabel = () => {
    if (locationStatus === 'loading') return 'Detectando ubicación…'
    if (locationStatus === 'ready' && userLocation) return 'Ubicación activa'
    if (locationStatus === 'fallback') return 'Zona San Martín (aproximada)'
    if (locationStatus === 'unsupported') return 'Geolocalización no disponible'
    return 'Ubicación no disponible'
  }

  const priceLabel = PRICE_OPTIONS.find((o) => o.value === maxPrice)?.label || 'Precio'
  const distLabel = DISTANCE_OPTIONS.find((o) => o.value === maxDistance)?.label || 'Cercanía'
  const sortLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label || 'Oferta'

  return (
    <section className="home-section">
      {/* Barra superior: ubicación + actualizar (reemplaza el título de la página) */}
      <div className="home-topbar">
        <span className="location-text">
          <span aria-hidden="true">📍</span> {locationLabel()}
        </span>
        <button
          type="button"
          className="btn-icon"
          onClick={requestLocation}
          aria-label="Actualizar ubicación"
          title="Actualizar ubicación"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M23 4v6h-6" />
            <path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>

      <form className="search-box" onSubmit={handleSearch} role="search">
        <div className="search-input-wrap">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar leche, arroz, pan…"
            aria-label="Buscar productos"
          />
          {query && (
            <button type="button" className="search-clear" onClick={clearSearch} aria-label="Limpiar búsqueda">
              ×
            </button>
          )}
          <button type="submit" className="search-submit" aria-label="Buscar" title="Buscar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        </div>
      </form>

      {/* Filtros en línea — estilo botón ghost */}
      <div className="filter-row" role="group" aria-label="Filtros">
        <label className="filter-chip">
          <span className="filter-chip-label">Precio</span>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Filtrar por precio"
          >
            {PRICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span className="filter-chip-value">{priceLabel}</span>
        </label>

        <label className="filter-chip">
          <span className="filter-chip-label">Cercanía</span>
          <select
            value={maxDistance}
            onChange={(e) => setMaxDistance(Number(e.target.value))}
            aria-label="Filtrar por distancia"
          >
            {DISTANCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span className="filter-chip-value">{distLabel}</span>
        </label>

        <label className="filter-chip">
          <span className="filter-chip-label">Oferta</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Ordenar ofertas"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span className="filter-chip-value">{sortLabel}</span>
        </label>
      </div>

      {/* Promociones (solo pantallas sin panel derecho): debajo de filtros, arriba de la ubicación */}
      <PromoStrip />

      {results.length === 0 ? (
        <div className="empty-state">
          <p className="empty-icon" aria-hidden="true">
            😕
          </p>
          <p>
            {submittedQuery
              ? `No hay resultados para “${submittedQuery}” con estos filtros`
              : 'No hay productos cerca con estos filtros'}
          </p>
          {submittedQuery && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={clearSearch}
              style={{ marginTop: '0.75rem' }}
            >
              Ver todas las ofertas
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="results-count">
            {submittedQuery
              ? `${results.length} resultado${results.length !== 1 ? 's' : ''} para “${submittedQuery}”`
              : `${results.length} oferta${results.length !== 1 ? 's' : ''} cerca de vos`}
          </p>
          <div className="results">
            {results.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                to={`/tienda/${storeIdOf(p)}?tab=productos&p=${encodeURIComponent(p.id)}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
