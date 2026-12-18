import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useProducts } from '../hooks/useProducts'
import Price, { formatPrice } from './Price'
import ProductImage from './ProductImage'

const searchLink = (p) => `/?q=${encodeURIComponent(p.name)}`

function distanceLabel(km) {
  if (km == null) return null
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

// Tarjeta destacada (la primera promoción)
function FeaturedPromo({ p }) {
  return (
    <Link to={searchLink(p)} className="promo-featured">
      <span className="promo-chip promo-chip-lg">-{p.promoPct}%</span>
      <div className="promo-featured-media">
        <ProductImage product={p} />
      </div>
      <div className="promo-featured-body">
        <h3>{p.name}</h3>
        <p className="promo-store">
          {p.store}
          {distanceLabel(p.distance) && <span> · {distanceLabel(p.distance)}</span>}
        </p>
        <div className="promo-featured-price">
          <Price value={p.price} />
          <span className="price-old">{formatPrice(p.listPrice)}</span>
        </div>
        <span className="promo-cta">Ver oferta →</span>
      </div>
    </Link>
  )
}

// Fila compacta
function PromoRow({ p }) {
  return (
    <Link to={searchLink(p)} className="promo-row">
      <div className="promo-row-media">
        <ProductImage product={p} />
      </div>
      <div className="promo-row-body">
        <span className="promo-row-name">{p.name}</span>
        <span className="promo-store">{p.store}</span>
        <div className="promo-row-price">
          <Price value={p.price} size="sm" />
          <span className="price-old">{formatPrice(p.listPrice)}</span>
        </div>
      </div>
      <span className="promo-chip">-{p.promoPct}%</span>
    </Link>
  )
}

// Panel derecho de Inicio (estilo X): promociones pagas por las tiendas
export function PromoPanel() {
  const { user } = useAuth()
  const { promoted } = useProducts()
  const [featured, ...rest] = promoted
  const list = rest.slice(0, 4)

  return (
    <aside className="promo-panel" aria-label="Promociones destacadas">
      <div className="promo-panel-inner">
        <header className="promo-panel-header">
          <h2>Promociones</h2>
          <span className="ad-tag">Publicidad</span>
        </header>

        {!featured ? (
          <p className="promo-empty">Todavía no hay promociones activas cerca tuyo.</p>
        ) : (
          <>
            <FeaturedPromo p={featured} />
            {list.length > 0 && (
              <div className="promo-list">
                {list.map((p) => (
                  <PromoRow key={p.id} p={p} />
                ))}
              </div>
            )}
          </>
        )}

        <footer className="promo-panel-footer">
          {user?.role === 'store' ? (
            <>
              <strong>¿Querés aparecer acá?</strong>
              <span>Promocioná tus productos desde tu perfil.</span>
              <Link to="/mis-publicaciones" className="btn btn-primary btn-sm">
                Gestionar promociones
              </Link>
            </>
          ) : (
            <span>Las tiendas pagan para destacar sus ofertas en este espacio.</span>
          )}
        </footer>
      </div>
    </aside>
  )
}

// En pantallas angostas el panel derecho no entra: se muestra como carrusel arriba del listado
export function PromoStrip() {
  const { promoted } = useProducts()
  if (promoted.length === 0) return null
  return (
    <section className="promo-strip" aria-label="Promociones destacadas">
      <div className="promo-strip-header">
        <h2>Promociones</h2>
        <span className="ad-tag">Publicidad</span>
      </div>
      <div className="promo-strip-track">
        {promoted.map((p) => (
          <Link key={p.id} to={searchLink(p)} className="promo-strip-card">
            <span className="promo-chip">-{p.promoPct}%</span>
            <div className="promo-row-media">
              <ProductImage product={p} />
            </div>
            <span className="promo-row-name">{p.name}</span>
            <div className="promo-row-price">
              <Price value={p.price} size="sm" />
              <span className="price-old">{formatPrice(p.listPrice)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
