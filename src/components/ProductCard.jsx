import { Link, useNavigate } from 'react-router-dom'
import Price from './Price'
import ProductImage from './ProductImage'
import { RatingChip, HeartButton } from './Rating'
import { productKey, storeIdOf } from '../lib/catalog'

// Distancia siempre en km (ej. 0,8 km · 2,4 km)
function formatDistanceKm(km) {
  if (km == null) return null
  return `${km.toFixed(1).replace('.', ',')} km`
}

function PinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.800-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

// Tarjeta simplificada:
//   [foto]  Título ............ $Precio (con promo aplicada, sin etiquetas)
//                              ★ 4,6 (312)
//           📍 Tienda · ★ 4,2 ........ 1,2 km
// `to` (opcional): al tocar la tarjeta se navega ahí (perfil de la tienda, sección productos)
export default function ProductCard({ product, onDelete, to }) {
  const navigate = useNavigate()
  const key = productKey(product)
  const storeId = storeIdOf(product)
  const distance = formatDistanceKm(product.distance)

  // La tarjeta entera es clickeable, salvo sus controles (favoritos, calificar, links)
  const handleClick = (e) => {
    if (!to) return
    if (e.target.closest('button, a, input, select, [role="radio"]')) return
    navigate(to)
  }

  return (
    <article
      className={`product-card${to ? ' is-clickable' : ''}`}
      onClick={handleClick}
    >
      <div className="product-card-media">
        <ProductImage product={product} />
        <HeartButton type="product" id={key} name={product.name} />
      </div>

      <div className="product-card-body">
        <div className="pc-main">
          <h3 className="pc-name">
            {to ? (
              <Link to={to} className="pc-name-link">
                {product.name}
              </Link>
            ) : (
              product.name
            )}
          </h3>
          <div className="pc-price">
            <Price value={product.price} />
            <RatingChip type="product" id={key} label="el producto" />
          </div>
        </div>

        <div className="pc-store">
          <span className="pc-origin">
            <PinIcon />
            <span className="pc-store-name">{product.store}</span>
          </span>
          <HeartButton type="store" id={storeId} name={product.store} small />
          <RatingChip type="store" id={storeId} label="la tienda" showCount={false} align="left" direction="up" />
          {distance && (
            <span className="pc-distance" title="Distancia desde tu ubicación">
              {distance}
            </span>
          )}
        </div>

        {onDelete && (
          <div className="product-card-actions">
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(product.id)}>
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
