function formatPrice(n) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(n)
}

function formatDistance(km) {
  if (km == null) return 'Dist. n/d'
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}

const CATEGORY_EMOJI = {
  Lácteos: '🥛',
  Panadería: '🍞',
  Almacén: '🛒',
  Bebidas: '💧',
  Frescos: '🥚',
  Limpieza: '🧹',
  Otros: '📦'
}

export default function ProductCard({ product, onDelete }) {
  const emoji = CATEGORY_EMOJI[product.category] || '📦'

  return (
    <article className="product-card">
      <div className="product-card-media">
        {product.image ? (
          <img
            src={product.image}
            alt=""
            className="product-img"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
              e.currentTarget.nextSibling?.classList.remove('hidden')
            }}
          />
        ) : null}
        <div className={`product-img-fallback${product.image ? ' hidden' : ''}`} aria-hidden="true">
          {emoji}
        </div>
      </div>

      <div className="product-card-body">
        <div className="product-card-header">
          <h3 className="product-name">{product.name}</h3>
          <span className="product-price">{formatPrice(product.price)}</span>
        </div>
        <div className="product-meta">
          <span>🏪 {product.store}</span>
          <span>📏 {formatDistance(product.distance)}</span>
          <span className="badge">{product.category}</span>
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
