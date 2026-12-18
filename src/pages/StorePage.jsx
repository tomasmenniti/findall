import { useEffect, useMemo } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'
import ProductCard from '../components/ProductCard'
import { HeartButton, RatingChip } from '../components/Rating'

function InfoRow({ label, value }) {
  if (!value) return null
  return (
    <div className="profile-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

// Perfil público de una tienda. Se abre al tocar un producto del listado de Inicio.
// ?tab=productos (por defecto) | info   ·   ?p=<id> resalta el producto que se tocó
export default function StorePage() {
  const { storeId } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, getStoreProfile } = useAuth()
  const { getStoreProducts } = useProducts()

  const products = useMemo(
    () => [...getStoreProducts(storeId)].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    [getStoreProducts, storeId]
  )
  const profile = getStoreProfile(storeId)
  const name = profile?.storeName || products[0]?.store

  const tab = params.get('tab') === 'info' ? 'info' : 'productos'
  const highlightId = params.get('p')
  const isOwner = user?.role === 'store' && user.storeId === storeId

  // Llevar a la vista el producto que se tocó en Inicio
  useEffect(() => {
    if (tab !== 'productos' || !highlightId) return
    const el = document.getElementById(`prod-${highlightId}`)
    el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [tab, highlightId, products.length])

  const goBack = () => {
    // Si se abrió el enlace directo (sin historial de la app), volver a Inicio
    if (location.key === 'default') navigate('/')
    else navigate(-1)
  }

  const goTab = (next) => setParams(next === 'productos' ? { tab: 'productos' } : { tab: next })

  if (!name) {
    return (
      <section>
        <div className="empty-state">
          <p style={{ fontSize: '2rem' }}>🏪</p>
          <p>
            No encontramos esta tienda.
            <br />
            <Link to="/">Volver al inicio</Link>
          </p>
        </div>
      </section>
    )
  }

  const hasInfo = profile && (profile.address || profile.city || profile.hours || profile.phone || profile.website)

  return (
    <section>
      <div className="store-back">
        <button type="button" className="btn btn-ghost btn-sm" onClick={goBack}>
          ← Volver
        </button>
      </div>

      <div className="profile-card profile-hero">
        <span className="profile-avatar" aria-hidden="true">
          {profile?.avatar || '🏪'}
        </span>
        <div className="profile-hero-info">
          <h1 className="profile-name">{name}</h1>
          <div className="store-hero-meta">
            <RatingChip type="store" id={storeId} label="la tienda" align="left" />
            <span>
              {products.length} producto{products.length !== 1 ? 's' : ''}
            </span>
          </div>
          {profile?.description && <p className="store-description">{profile.description}</p>}
          <div className="store-hero-actions">
            <HeartButton type="store" id={storeId} name={name} />
            {isOwner && (
              <>
                <Link to="/mis-publicaciones" className="btn btn-primary btn-sm">
                  Gestionar publicaciones
                </Link>
                <Link to="/perfil" className="btn btn-ghost btn-sm">
                  Editar perfil
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <nav className="profile-tabs" role="tablist" aria-label="Secciones de la tienda">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'productos'}
          className={`profile-tab${tab === 'productos' ? ' active' : ''}`}
          onClick={() => goTab('productos')}
        >
          Productos
          <span className="profile-tab-count">{products.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'info'}
          className={`profile-tab${tab === 'info' ? ' active' : ''}`}
          onClick={() => goTab('info')}
        >
          Información
        </button>
      </nav>

      {tab === 'productos' ? (
        products.length === 0 ? (
          <div className="empty-state compact">
            <p className="empty-icon" aria-hidden="true">
              📦
            </p>
            <p>Esta tienda todavía no publicó productos.</p>
          </div>
        ) : (
          <div className="results">
            {products.map((p) => (
              <div key={p.id} id={`prod-${p.id}`} className={String(p.id) === highlightId ? 'is-highlight' : ''}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )
      ) : hasInfo ? (
        <div className="profile-card">
          <dl className="profile-list">
            <InfoRow label="Dirección" value={profile.address} />
            <InfoRow label="Ciudad / zona" value={profile.city} />
            <InfoRow label="Horarios" value={profile.hours} />
            <InfoRow label="Teléfono" value={profile.phone} />
            <InfoRow label="Web / Instagram" value={profile.website} />
          </dl>
        </div>
      ) : (
        <div className="empty-state compact">
          <p className="empty-icon" aria-hidden="true">
            ℹ️
          </p>
          <p>Esta tienda todavía no cargó su información de contacto.</p>
        </div>
      )}
    </section>
  )
}
