import Price, { formatPrice } from './Price'
import ProductImage from './ProductImage'

function formatDistance(km) {
  if (km == null) return 'Dist. n/d'
  if (km < 1) return `${Math.round(km * 1000)} m`
  return `${km.toFixed(1)} km`
}

// `deal` (opcional): { isBest: boolean, diff: number } comparación con otras ofertas del mismo producto
export default function ProductCard({ product, onDelete, deal }) {
  return (
    <article className={`product-card${deal?.isBest ? ' is-best' : ''}`}>
      <div className="product-card-media">
        <ProductImage product={product} />
        {deal?.isBest && <span className="best-ribbon">Mejor precio</span>}
      </div>

      <div className="product-card-body">
        <h3 className="product-name">{product.name}</h3>
        <div className="product-meta">
          <span>🏪 {product.store}</span>
          <span>📏 {formatDistance(product.distance)}</span>
        </div>

        <div className="product-card-footer">
          <div className="product-price-block">
            <Price value={product.price} />
            {deal && !deal.isBest && deal.diff > 0 && (
              <span className="price-diff">+{formatPrice(deal.diff)} vs. mejor precio</span>
            )}
          </div>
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
